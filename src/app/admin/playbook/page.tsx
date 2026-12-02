import type { Metadata } from "next";
import Link from "next/link";
import { offer } from "@/content/offer";
import { playbook } from "@/content/playbook";
import { OfferStack } from "@/components/OfferStack";

export const metadata: Metadata = {
  title: "Crew playbook",
  robots: { index: false, follow: false },
};

export default function PlaybookPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <Link href="/admin" className="text-sm text-mist-dim hover:text-mist print:hidden">
        ← All quotes
      </Link>
      <p className="eyebrow mt-4">Quote crew playbook</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">How to present the offer at the house</h1>
      <p className="mt-4 leading-relaxed text-mist-dim">{playbook.intro}</p>

      <div className="card mt-8 p-6 text-sm">
        <p className="font-semibold">The only deadline</p>
        <p className="mt-2 text-mist-dim">
          Every quote carries a {offer.urgency.fastActionHours}-hour fast-action window that starts when you save it. The customer sees the exact time on their quote. There is no slot count and no season deadline to track; we take every house we can light. Your one follow-up job is the reminder text, 24 hours before that window closes.
        </p>
      </div>

      <h2 className="mt-12 text-2xl font-semibold">Rules</h2>
      <ol className="mt-4 space-y-2">
        {playbook.rules.map((r, i) => (
          <li key={r} className="flex gap-3 text-sm">
            <span className="font-display text-lg font-semibold text-gold/60">{i + 1}</span>
            <span>{r}</span>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-2xl font-semibold">The five steps</h2>
      <ol className="mt-6 space-y-6">
        {playbook.steps.map((s, i) => (
          <li key={s.title} className="card p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-lg font-semibold">
                <span className="mr-2 font-display text-gold/60">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h3>
              <span className="shrink-0 text-xs text-mist-dim">{s.time}</span>
            </div>
            <p className="mt-1 text-sm text-mist-dim">Goal: {s.goal}</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              {s.do.map((d) => (
                <li key={d} className="flex gap-2">
                  <span className="text-gold">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            {s.say && (
              <div className="mt-4 space-y-2">
                {s.say.map((line) => (
                  <p key={line} className="rounded-xl border border-gold/20 bg-gold/[0.06] px-4 py-3 text-sm italic">
                    “{line}”
                  </p>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-2xl font-semibold">What the customer sees on the quote</h2>
      <p className="mt-2 text-sm text-mist-dim">Know this stack cold. Say it in this order.</p>
      <div className="mt-6">
        <OfferStack showCta={false} compact />
      </div>
      <ul className="mt-4 space-y-1 text-sm text-mist-dim">
        {offer.bonuses.map((b) => (
          <li key={b.id}>
            <span className="text-mist">{b.title}</span> answers: “{b.objection}”
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl font-semibold">Objections</h2>
      <div className="mt-6 space-y-4">
        {playbook.objections.map((o) => (
          <div key={o.objection} className="card p-5">
            <p className="font-semibold">“{o.objection}”</p>
            <p className="mt-2 text-sm leading-relaxed text-mist-dim">{o.answer}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-semibold">Text templates</h2>
      <div className="mt-6 space-y-4">
        {playbook.texts.map((t) => (
          <div key={t.when} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gold">{t.when}</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{t.message}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-mist-dim">
        Placeholders in braces: {"{first}"} customer first name, {"{link}"} the quote link, {"{deadline}"} the fast-action deadline shown on the quote,{" "}
        {"{time}"} the hour it closes, {"{date}"} the install date you agree on, {"{takedown}"} the takedown line&apos;s price.
      </p>
    </section>
  );
}
