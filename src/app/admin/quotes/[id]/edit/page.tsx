import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuoteBuilder } from "@/components/quote/QuoteBuilder";
import { connection } from "next/server";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Edit quote",
  robots: { index: false, follow: false },
};

export default function EditQuotePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="px-5 py-10 sm:px-8">
      <Suspense fallback={<p className="mx-auto max-w-5xl text-sm text-mist-dim">Loading quote…</p>}>
        <Editor params={params} />
      </Suspense>
    </section>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const quote = await db().getQuote(id);
  if (!quote) notFound();
  return (
    <>
      <div className="mx-auto max-w-5xl">
        <Link href={`/admin/quotes/${quote.id}`} className="text-sm text-mist-dim hover:text-mist">
          ← Back to quote
        </Link>
        <p className="eyebrow mt-4">Edit quote</p>
        <h1 className="mt-2 text-3xl font-semibold">{quote.customer.name}</h1>
        <p className="mt-1 text-sm text-mist-dim">Saving recalculates every line at today&apos;s rates and resets the validity window.</p>
      </div>
      <QuoteBuilder
        initial={{
          id: quote.id,
          customer: quote.customer,
          inputs: quote.inputs,
          notes: quote.notes,
          offer: quote.offer,
          existingPhotoIds: quote.photoIds,
        }}
      />
    </>
  );
}
