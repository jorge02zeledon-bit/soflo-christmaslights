import type { Metadata } from "next";
import Link from "next/link";
import { QuoteBuilder } from "@/components/quote/QuoteBuilder";

export const metadata: Metadata = {
  title: "New quote",
  robots: { index: false, follow: false },
};

export default function NewQuotePage() {
  return (
    <section className="px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="text-sm text-mist-dim hover:text-mist">
          ← All quotes
        </Link>
        <p className="eyebrow mt-4">New quote</p>
        <h1 className="mt-2 text-3xl font-semibold">Walk the property, fill this in</h1>
      </div>
      <QuoteBuilder />
    </section>
  );
}
