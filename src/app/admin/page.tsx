import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/admin";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/pricing";
import { StatusPill } from "@/components/quote/QuoteDocument";

export const metadata: Metadata = {
  title: "Quotes",
  robots: { index: false, follow: false },
};

export default function AdminHome() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Owner area</p>
          <h1 className="mt-2 text-3xl font-semibold">Quotes</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/playbook" className="btn btn-ghost">
            Crew playbook
          </Link>
          <form action={logout}>
            <button type="submit" className="btn btn-ghost">
              Sign out
            </button>
          </form>
          <Link href="/admin/quotes/new" className="btn btn-primary">
            + New quote
          </Link>
        </div>
      </div>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-mist-dim">Loading quotes…</p>}>
          <QuoteList />
        </Suspense>
      </div>
    </section>
  );
}

async function QuoteList() {
  await connection();
  const quotes = await db().listQuotes();
  if (quotes.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="text-lg font-semibold">No quotes yet</p>
        <p className="mt-2 text-sm text-mist-dim">Tap “New quote”, take a few photos of the property, enter the measurements and save.</p>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
      {quotes.map((q) => (
        <li key={q.id}>
          <Link href={`/admin/quotes/${q.id}`} className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.03]">
            <div className="min-w-0">
              <p className="truncate font-semibold">{q.customer.name}</p>
              <p className="truncate text-sm text-mist-dim">
                {q.customer.address}
                {q.customer.city ? `, ${q.customer.city}` : ""}
              </p>
              <p className="mt-1 text-xs text-mist-dim">
                {new Date(q.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · valid through {q.validUntil}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-xl font-semibold text-gold">{formatMoney(q.total)}</p>
              <div className="mt-1">
                <StatusPill status={q.status} />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
