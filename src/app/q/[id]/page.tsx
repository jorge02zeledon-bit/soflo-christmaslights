import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ApproveForm, PrintButton } from "@/components/quote/ClientButtons";
import { QuoteDocument } from "@/components/quote/QuoteDocument";
import { business } from "@/content/site";
import { connection } from "next/server";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Your quote",
  description: "Your itemized Christmas lighting quote.",
  robots: { index: false, follow: false },
};

export default function CustomerQuotePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 print:max-w-none print:px-0 print:py-0">
      <Suspense fallback={<p className="text-sm text-mist-dim">Loading your quote…</p>}>
        <CustomerQuote params={params} />
      </Suspense>
    </section>
  );
}

async function CustomerQuote({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const quote = await db().getQuote(id);
  if (!quote) notFound();
  const now = new Date();
  const expired = quote.status === "expired" || quote.validUntil < now.toISOString().slice(0, 10);
  const fastActionOpen = quote.status === "approved" || !quote.offer.fastActionDeadline || new Date(quote.offer.fastActionDeadline) > now;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm text-mist-dim">
          Questions? Call or text{" "}
          <a href={business.phoneHref} className="font-semibold text-gold">
            {business.phone}
          </a>
        </p>
        <PrintButton />
      </div>
      <QuoteDocument quote={quote} fastActionOpen={fastActionOpen} />
      <div className="mt-6">
        {quote.status === "approved" ? (
          <div className="card border-holly/40 bg-holly/10 p-6 text-center print:hidden" role="status">
            <p className="text-xl font-semibold">This quote is approved</p>
            <p className="mt-2 text-sm text-mist-dim">We&apos;ll be in touch to confirm your install date. Thank you!</p>
          </div>
        ) : expired ? (
          <div className="card p-6 text-center print:hidden">
            <p className="text-xl font-semibold">This quote has expired</p>
            <p className="mt-2 text-sm text-mist-dim">
              Call or text {business.phone} and we&apos;ll refresh it with current availability.
            </p>
          </div>
        ) : (
          <ApproveForm quoteId={quote.id} customerName={quote.customer.name} />
        )}
      </div>
    </>
  );
}
