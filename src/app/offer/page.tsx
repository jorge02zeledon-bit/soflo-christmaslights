import type { Metadata } from "next";
import Link from "next/link";
import { OfferStack } from "@/components/OfferStack";
import { QuoteForm } from "@/components/QuoteForm";
import { business } from "@/content/site";
import { offer } from "@/content/offer";

export const metadata: Metadata = {
  title: offer.name,
  description: offer.headline,
};

export default function OfferPage() {
  return (
    <>
      <section className="sky border-b border-white/5">
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-20 sm:px-8 sm:pt-24">
          <p className="eyebrow">Founding season offer</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.05] sm:text-5xl md:text-6xl">{offer.headline}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist-dim">{offer.subheadline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#claim" className="btn btn-primary">
              {offer.cta}
            </Link>
            <a href={business.phoneHref} className="btn btn-ghost">
              Call {business.phone}
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
        <OfferStack showCta={false} />
      </section>

      <section className="border-t border-white/5 bg-night-900/60">
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
          <p className="eyebrow">How to think about it</p>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Why this is an easy yes</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Reason title="The outcome is the one you want" text="Not “some lights”. The house people slow down for, designed with you on a photo before anyone climbs a ladder." />
            <Reason title="You can see it will happen" text="Insured crew, tested after dark, a lights-on walkthrough and a 48-hour repair promise. If we miss your date, the labor is free." />
            <Reason title="It happens fast" text="One afternoon from empty roofline to lit. Approve today and your install date is held with a 50% deposit." />
            <Reason title="It costs you no effort" text="No buying lights, no ladders, no tangled strands, no January chore. You text us once in the fall and once if a bulb goes out." />
          </div>
        </div>
      </section>

      <section id="claim" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Claim your slot</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Tell us about your home</h2>
            <p className="mt-5 leading-relaxed text-mist-dim">
              We reply within one business day with a photo mock-up and an itemized quote. Approve it within {offer.urgency.fastActionHours} hours and the
              fast-action bonus is yours.
            </p>
            <p className="mt-6 text-sm font-semibold">
              <span className="text-gold">{offer.scarcity.slotsRemaining}</span> {offer.scarcity.periodLabel}.
            </p>
          </div>
          <QuoteForm compact />
        </div>
      </section>
    </>
  );
}

function Reason({ title, text }: { title: string; text: string }) {
  return (
    <div className="card p-6">
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-mist-dim">{text}</p>
    </div>
  );
}
