import { neon } from "@neondatabase/serverless";
import type { QuoteBreakdown, QuoteInputs } from "@/lib/pricing";

/**
 * Quote storage. Uses Neon Postgres over HTTP when DATABASE_URL is set.
 * Without it (local dev, fresh deploy) an in-memory store keeps the app
 * working, with a warning; data is lost on restart.
 */

export type QuoteStatus = "draft" | "sent" | "approved" | "declined" | "expired";

export type Customer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
};

export type QuoteOffer = {
  /** Bonus ids from src/content/offer.ts included on this quote. */
  bonusIds: string[];
  /** ISO datetime by which the customer must approve to keep fast-action bonuses. */
  fastActionDeadline: string | null;
};

export type QuoteRecord = {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: QuoteStatus;
  customer: Customer;
  inputs: QuoteInputs;
  breakdown: QuoteBreakdown;
  notes: string;
  offer: QuoteOffer;
  validUntil: string;
  approvedAt: string | null;
  approvedBy: string | null;
  photoIds: string[];
};

export type PhotoRecord = {
  id: string;
  quoteId: string;
  contentType: string;
  caption: string;
  data: string; // base64
};

type QuoteSummary = Pick<QuoteRecord, "id" | "createdAt" | "status" | "customer" | "validUntil"> & { total: number };

interface Store {
  ensure(): Promise<void>;
  insertQuote(q: QuoteRecord): Promise<void>;
  updateQuote(q: QuoteRecord): Promise<void>;
  getQuote(id: string): Promise<QuoteRecord | null>;
  listQuotes(): Promise<QuoteSummary[]>;
  deleteQuote(id: string): Promise<void>;
  setStatus(id: string, status: QuoteStatus, extra?: { approvedBy?: string }): Promise<void>;
  insertPhotos(photos: PhotoRecord[]): Promise<void>;
  getPhoto(id: string): Promise<PhotoRecord | null>;
  deletePhoto(id: string, quoteId: string): Promise<void>;
}

/* ------------------------------------------------------------------ */
/* Postgres (Neon)                                                     */
/* ------------------------------------------------------------------ */

function pgStore(url: string): Store {
  const sql = neon(url);
  let ready: Promise<void> | null = null;

  const ensure = () => {
    if (!ready) {
      ready = (async () => {
        await sql`CREATE TABLE IF NOT EXISTS quotes (
          id text PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now(),
          status text NOT NULL DEFAULT 'draft',
          customer jsonb NOT NULL,
          inputs jsonb NOT NULL,
          breakdown jsonb NOT NULL,
          notes text NOT NULL DEFAULT '',
          valid_until date NOT NULL,
          approved_at timestamptz,
          approved_by text
        )`;
        await sql`CREATE TABLE IF NOT EXISTS quote_photos (
          id text PRIMARY KEY,
          quote_id text NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
          content_type text NOT NULL,
          caption text NOT NULL DEFAULT '',
          data text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )`;
        await sql`CREATE INDEX IF NOT EXISTS quote_photos_quote_id ON quote_photos(quote_id)`;
        await sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS offer jsonb NOT NULL DEFAULT '{"bonusIds":[],"fastActionDeadline":null}'::jsonb`;
      })().catch((e) => {
        ready = null;
        throw e;
      });
    }
    return ready;
  };

  const rowToQuote = (r: Record<string, unknown>, photoIds: string[]): QuoteRecord => ({
    id: r.id as string,
    createdAt: new Date(r.created_at as string).toISOString(),
    updatedAt: new Date(r.updated_at as string).toISOString(),
    status: r.status as QuoteStatus,
    customer: r.customer as Customer,
    inputs: r.inputs as QuoteInputs,
    breakdown: r.breakdown as QuoteBreakdown,
    notes: (r.notes as string) ?? "",
    offer: normalizeOffer(r.offer),
    validUntil: String(r.valid_until).slice(0, 10),
    approvedAt: r.approved_at ? new Date(r.approved_at as string).toISOString() : null,
    approvedBy: (r.approved_by as string | null) ?? null,
    photoIds,
  });

  return {
    ensure,
    async insertQuote(q) {
      await ensure();
      await sql`INSERT INTO quotes (id, status, customer, inputs, breakdown, notes, offer, valid_until)
        VALUES (${q.id}, ${q.status}, ${JSON.stringify(q.customer)}::jsonb, ${JSON.stringify(q.inputs)}::jsonb, ${JSON.stringify(q.breakdown)}::jsonb, ${q.notes}, ${JSON.stringify(q.offer)}::jsonb, ${q.validUntil})`;
    },
    async updateQuote(q) {
      await ensure();
      await sql`UPDATE quotes SET customer = ${JSON.stringify(q.customer)}::jsonb, inputs = ${JSON.stringify(q.inputs)}::jsonb,
        breakdown = ${JSON.stringify(q.breakdown)}::jsonb, notes = ${q.notes}, offer = ${JSON.stringify(q.offer)}::jsonb, valid_until = ${q.validUntil}, updated_at = now()
        WHERE id = ${q.id}`;
    },
    async getQuote(id) {
      await ensure();
      const rows = await sql`SELECT * FROM quotes WHERE id = ${id}`;
      if (rows.length === 0) return null;
      const photos = await sql`SELECT id FROM quote_photos WHERE quote_id = ${id} ORDER BY created_at`;
      return rowToQuote(rows[0], photos.map((p) => p.id as string));
    },
    async listQuotes() {
      await ensure();
      const rows = await sql`SELECT id, created_at, status, customer, valid_until, breakdown->'total' AS total FROM quotes ORDER BY created_at DESC LIMIT 200`;
      return rows.map((r) => ({
        id: r.id as string,
        createdAt: new Date(r.created_at as string).toISOString(),
        status: r.status as QuoteStatus,
        customer: r.customer as Customer,
        validUntil: String(r.valid_until).slice(0, 10),
        total: Number(r.total),
      }));
    },
    async deleteQuote(id) {
      await ensure();
      await sql`DELETE FROM quotes WHERE id = ${id}`;
    },
    async setStatus(id, status, extra) {
      await ensure();
      if (status === "approved") {
        await sql`UPDATE quotes SET status = ${status}, approved_at = now(), approved_by = ${extra?.approvedBy ?? null}, updated_at = now() WHERE id = ${id}`;
      } else {
        await sql`UPDATE quotes SET status = ${status}, updated_at = now() WHERE id = ${id}`;
      }
    },
    async insertPhotos(photos) {
      await ensure();
      for (const p of photos) {
        await sql`INSERT INTO quote_photos (id, quote_id, content_type, caption, data) VALUES (${p.id}, ${p.quoteId}, ${p.contentType}, ${p.caption}, ${p.data})`;
      }
    },
    async getPhoto(id) {
      await ensure();
      const rows = await sql`SELECT id, quote_id, content_type, caption, data FROM quote_photos WHERE id = ${id}`;
      if (rows.length === 0) return null;
      const r = rows[0];
      return { id: r.id as string, quoteId: r.quote_id as string, contentType: r.content_type as string, caption: r.caption as string, data: r.data as string };
    },
    async deletePhoto(id, quoteId) {
      await ensure();
      await sql`DELETE FROM quote_photos WHERE id = ${id} AND quote_id = ${quoteId}`;
    },
  };
}

/* ------------------------------------------------------------------ */
/* In-memory fallback                                                  */
/* ------------------------------------------------------------------ */

function memoryStore(): Store {
  const g = globalThis as unknown as { __sofloQuotes?: Map<string, QuoteRecord>; __sofloPhotos?: Map<string, PhotoRecord> };
  g.__sofloQuotes ??= new Map();
  g.__sofloPhotos ??= new Map();
  const quotes = g.__sofloQuotes;
  const photos = g.__sofloPhotos;
  return {
    async ensure() {},
    async insertQuote(q) {
      quotes.set(q.id, { ...q });
    },
    async updateQuote(q) {
      const prev = quotes.get(q.id);
      if (prev) quotes.set(q.id, { ...prev, ...q, updatedAt: new Date().toISOString() });
    },
    async getQuote(id) {
      const q = quotes.get(id);
      if (!q) return null;
      const photoIds = [...photos.values()].filter((p) => p.quoteId === id).map((p) => p.id);
      return { ...q, photoIds };
    },
    async listQuotes() {
      return [...quotes.values()]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((q) => ({ id: q.id, createdAt: q.createdAt, status: q.status, customer: q.customer, validUntil: q.validUntil, total: q.breakdown.total }));
    },
    async deleteQuote(id) {
      quotes.delete(id);
      for (const p of [...photos.values()]) if (p.quoteId === id) photos.delete(p.id);
    },
    async setStatus(id, status, extra) {
      const q = quotes.get(id);
      if (!q) return;
      quotes.set(id, { ...q, status, approvedAt: status === "approved" ? new Date().toISOString() : q.approvedAt, approvedBy: extra?.approvedBy ?? q.approvedBy });
    },
    async insertPhotos(list) {
      for (const p of list) photos.set(p.id, p);
    },
    async getPhoto(id) {
      return photos.get(id) ?? null;
    },
    async deletePhoto(id) {
      photos.delete(id);
    },
  };
}

function normalizeOffer(raw: unknown): QuoteOffer {
  const o = (raw ?? {}) as Partial<QuoteOffer>;
  return {
    bonusIds: Array.isArray(o.bonusIds) ? o.bonusIds.filter((x): x is string => typeof x === "string") : [],
    fastActionDeadline: typeof o.fastActionDeadline === "string" ? o.fastActionDeadline : null,
  };
}

let store: Store | null = null;
export function db(): Store {
  if (!store) {
    const url = process.env.DATABASE_URL;
    if (url) {
      store = pgStore(url);
    } else {
      console.warn("[db] DATABASE_URL is not set; quotes are kept in memory and lost on restart.");
      store = memoryStore();
    }
  }
  return store;
}

export function newId(length = 10) {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
