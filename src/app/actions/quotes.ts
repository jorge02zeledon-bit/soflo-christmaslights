"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, isValidAdminCookie } from "@/lib/admin-auth";
import { db, newId, type Customer, type PhotoRecord, type QuoteRecord, type QuoteStatus } from "@/lib/db";
import { computeQuote, sanitize } from "@/lib/pricing";
import { rates } from "@/content/rates";
import { offer as offerContent } from "@/content/offer";
import { sendQuoteEmail } from "@/lib/email";
import { business } from "@/content/site";

const MAX_PHOTOS = 12;
const MAX_PHOTO_BYTES = 2_500_000;

async function requireAdmin() {
  const store = await cookies();
  if (!(await isValidAdminCookie(store.get(ADMIN_COOKIE)?.value))) {
    throw new Error("Not authorized");
  }
}

const text = (fd: FormData, key: string, max = 300) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};

export type SaveQuoteState = { error?: string };

/** Create or update a quote from the builder form, including any captured photos. */
export async function saveQuote(_prev: SaveQuoteState, formData: FormData): Promise<SaveQuoteState> {
  await requireAdmin();

  const existingId = text(formData, "quoteId", 32);
  const customer: Customer = {
    name: text(formData, "customerName", 120),
    phone: text(formData, "customerPhone", 40),
    email: text(formData, "customerEmail", 160),
    address: text(formData, "customerAddress", 240),
    city: text(formData, "customerCity", 80),
  };
  if (customer.name.length < 2) return { error: "Customer name is required." };
  if (customer.address.length < 4) return { error: "Property address is required." };

  const raw: Record<string, unknown> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string") raw[k] = v;
  const inputs = sanitize(raw);
  const breakdown = computeQuote(inputs);
  if (breakdown.subtotal <= 0) return { error: "Add at least one lit item (roofline, palms, wreaths…) before saving." };

  const validDays = Math.max(1, Math.min(90, Number(text(formData, "validDays", 3)) || rates.terms.quoteValidDays));
  const validUntil = new Date(Date.now() + validDays * 86_400_000).toISOString().slice(0, 10);
  const notes = text(formData, "notes", 2000);
  const validBonusIds = new Set<string>(offerContent.bonuses.map((b) => b.id));
  const bonusIds = formData
    .getAll("bonuses")
    .filter((b): b is string => typeof b === "string" && validBonusIds.has(b));
  const fastActionHours = Math.max(0, Math.min(24 * 30, Number(text(formData, "fastActionHours", 5)) || 0));
  const hasFastAction = bonusIds.some((id) => offerContent.bonuses.find((b) => b.id === id)?.fastAction);
  const fastActionDeadline = hasFastAction && fastActionHours > 0 ? new Date(Date.now() + fastActionHours * 3_600_000).toISOString() : null;
  const quoteOffer = { bonusIds, fastActionDeadline };

  const photos: PhotoRecord[] = [];
  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  const captions = formData.getAll("photoCaptions").map((c) => (typeof c === "string" ? c.slice(0, 120) : ""));
  for (const [idx, file] of files.slice(0, MAX_PHOTOS).entries()) {
    if (!file.type.startsWith("image/")) continue;
    if (file.size > MAX_PHOTO_BYTES) return { error: `Photo ${idx + 1} is still ${(file.size / 1_000_000).toFixed(1)} MB after shrinking. Remove it and take it again with “Take photo”.` };
    const buf = Buffer.from(await file.arrayBuffer());
    photos.push({ id: newId(14), quoteId: "", contentType: file.type, caption: captions[idx] ?? "", data: buf.toString("base64") });
  }

  const store = db();
  let id = existingId;
  if (existingId) {
    const prev = await store.getQuote(existingId);
    if (!prev) return { error: "That quote no longer exists." };
    if (prev.photoIds.length + photos.length > MAX_PHOTOS) return { error: `A quote can hold up to ${MAX_PHOTOS} photos.` };
    await store.updateQuote({ ...prev, customer, inputs, breakdown, notes, offer: quoteOffer, validUntil });
  } else {
    id = newId(10);
    const now = new Date().toISOString();
    const record: QuoteRecord = {
      id,
      createdAt: now,
      updatedAt: now,
      status: "draft",
      customer,
      inputs,
      breakdown,
      notes,
      offer: quoteOffer,
      validUntil,
      approvedAt: null,
      approvedBy: null,
      photoIds: [],
    };
    await store.insertQuote(record);
  }
  if (photos.length) await store.insertPhotos(photos.map((p) => ({ ...p, quoteId: id })));

  revalidatePath("/admin");
  redirect(`/admin/quotes/${id}`);
}

export async function deleteQuote(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "quoteId", 32);
  if (id) await db().deleteQuote(id);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deletePhoto(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "photoId", 32);
  const quoteId = text(formData, "quoteId", 32);
  if (id && quoteId) await db().deletePhoto(id, quoteId);
  revalidatePath(`/admin/quotes/${quoteId}`);
}

export async function setQuoteStatus(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "quoteId", 32);
  const status = text(formData, "status", 20) as QuoteStatus;
  const allowed: QuoteStatus[] = ["draft", "sent", "approved", "declined", "expired"];
  if (id && allowed.includes(status)) await db().setStatus(id, status);
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin");
}

export type SendState = { ok?: boolean; error?: string };

/** Mark a quote as sent after the owner texted the link from their phone. */
export async function markQuoteSent(_prev: SendState, formData: FormData): Promise<SendState> {
  await requireAdmin();
  const id = text(formData, "quoteId", 32);
  const q = await db().getQuote(id);
  if (!q) return { error: "Quote not found." };
  if (q.status === "draft") await db().setStatus(id, "sent");
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin");
  return { ok: true };
}

/** Email the customer their private quote link and mark the quote as sent. */
export async function sendQuoteToCustomer(_prev: SendState, formData: FormData): Promise<SendState> {
  await requireAdmin();
  const id = text(formData, "quoteId", 32);
  const q = await db().getQuote(id);
  if (!q) return { error: "Quote not found." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q.customer.email)) {
    return { error: "The customer has no valid email on this quote. Copy the link and text it instead." };
  }
  const link = `${business.url}/q/${q.id}`;
  const body = [
    `Hi ${q.customer.name.split(" ")[0]},`,
    "",
    `Thanks for having us out. Your Christmas lighting quote for ${q.customer.address} is ready:`,
    link,
    "",
    `Total: $${q.breakdown.total.toFixed(2)} (deposit $${q.breakdown.deposit.toFixed(2)} to reserve your install date).`,
    `The quote is valid through ${q.validUntil}. Open the link to see the photos, every cost line and an approve button.`,
    "",
    `Questions? Call or text ${business.phone}.`,
    "",
    business.name,
  ].join("\n");
  try {
    const result = await sendQuoteEmail({
      subject: `Your Christmas lighting quote from ${business.name}`,
      text: body,
      to: q.customer.email,
      replyTo: business.email,
    });
    if (!result.delivered) return { error: "Email is not configured (RESEND_API_KEY). Copy the link and text it instead." };
  } catch (e) {
    console.error("[quote] send failed", e);
    return { error: "Email failed to send. Copy the link and text it instead." };
  }
  await db().setStatus(id, "sent");
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin");
  return { ok: true };
}

export type ApproveState = { ok?: boolean; error?: string };

/** Customer-facing: approve the quote from the public page and notify the owner. */
export async function approveQuote(_prev: ApproveState, formData: FormData): Promise<ApproveState> {
  const id = text(formData, "quoteId", 32);
  const name = text(formData, "approverName", 120);
  if (name.length < 2) return { error: "Please type your name to approve." };
  const store = db();
  const q = await store.getQuote(id);
  if (!q) return { error: "This quote could not be found." };
  if (q.status === "approved") return { ok: true };
  if (q.validUntil < new Date().toISOString().slice(0, 10)) {
    return { error: "This quote has expired. Call or text us and we'll refresh it." };
  }
  await store.setStatus(id, "approved", { approvedBy: name });
  try {
    await sendQuoteEmail({
      subject: `APPROVED: ${q.customer.name}, ${q.customer.address} ($${q.breakdown.total.toFixed(2)})`,
      text: [
        `${name} approved quote ${q.id}.`,
        "",
        `Customer: ${q.customer.name}, ${q.customer.phone}, ${q.customer.email}`,
        `Address:  ${q.customer.address}, ${q.customer.city}`,
        `Total:    $${q.breakdown.total.toFixed(2)}  Deposit: $${q.breakdown.deposit.toFixed(2)}`,
        "",
        `${business.url}/admin/quotes/${q.id}`,
      ].join("\n"),
    });
  } catch (e) {
    console.error("[quote] approval email failed", e);
  }
  revalidatePath(`/q/${id}`);
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin");
  return { ok: true };
}
