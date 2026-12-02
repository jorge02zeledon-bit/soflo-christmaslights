import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteQuote, setQuoteStatus } from "@/app/actions/quotes";
import { CopyLinkButton, PrintButton, SendEmailForm, TextQuoteForm } from "@/components/quote/ClientButtons";
import { QuoteDocument } from "@/components/quote/QuoteDocument";
import { business } from "@/content/site";
import { connection } from "next/server";
import { db, type QuoteStatus } from "@/lib/db";
import { formatMoney } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Quote",
  robots: { index: false, follow: false },
};

const STATUSES: QuoteStatus[] = ["draft", "sent", "approved", "declined", "expired"];

export default function AdminQuotePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <Link href="/admin" className="text-sm text-mist-dim hover:text-mist print:hidden">
        ← All quotes
      </Link>
      <Suspense fallback={<p className="mt-6 text-sm text-mist-dim">Loading quote…</p>}>
        <QuoteView params={params} />
      </Suspense>
    </section>
  );
}

async function QuoteView({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const quote = await db().getQuote(id);
  if (!quote) notFound();
  const link = `${business.url}/q/${quote.id}`;
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quote.customer.email);
  const first = quote.customer.name.split(" ")[0];
  const deadline = quote.offer.fastActionDeadline
    ? new Date(quote.offer.fastActionDeadline).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" })
    : null;
  const smsMessage = [
    `Hi ${first}, great meeting you today. Here is your Christmas lighting quote for ${quote.customer.address} with the photos and every line: ${link}`,
    `Total ${formatMoney(quote.breakdown.total)}, with a ${formatMoney(quote.breakdown.deposit)} deposit to hold your install date.`,
    deadline ? `Approve by ${deadline} to keep the free pathway lights.` : `The price holds through ${quote.validUntil}.`,
    `Text me with any question. ${business.name}, ${business.phone}`,
  ].join(" ");

  return (
    <>
      <div className="card mt-6 p-5 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <TextQuoteForm quoteId={quote.id} phone={quote.customer.phone} message={smsMessage} />
          <CopyLinkButton url={link} />
          <Link href={`/admin/quotes/${quote.id}/edit`} className="btn btn-ghost">
            Edit quote
          </Link>
          <Link href={`/q/${quote.id}`} className="btn btn-ghost" target="_blank">
            Preview as customer
          </Link>
          <PrintButton />
          <SendEmailForm quoteId={quote.id} hasEmail={hasEmail} />
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-4">
          <form action={setQuoteStatus} className="flex items-end gap-2">
            <input type="hidden" name="quoteId" value={quote.id} />
            <label className="block text-sm">
              <span className="mb-1 block text-xs text-mist-dim">Status</span>
              <select name="status" className="input py-2" defaultValue={quote.status}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn btn-ghost py-2">
              Update
            </button>
          </form>
          <form action={deleteQuote}>
            <input type="hidden" name="quoteId" value={quote.id} />
            <button type="submit" className="text-sm text-mist-dim hover:text-ember">
              Delete quote
            </button>
          </form>
        </div>
        <p className="mt-3 break-all text-xs text-mist-dim">
          Customer link: {link}
          {quote.approvedBy && (
            <>
              {" "}
              · Approved by {quote.approvedBy} on {quote.approvedAt ? new Date(quote.approvedAt).toLocaleString("en-US") : ""}
            </>
          )}
        </p>
      </div>
      <div className="mt-6">
        <QuoteDocument quote={quote} showInternal />
      </div>
    </>
  );
}
