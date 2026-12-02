import Link from "next/link";
import { cacheLife } from "next/cache";
import { bonusById, bonusTotal, coreValueTotal, offer } from "@/content/offer";
import { Check } from "@/components/Icons";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/**
 * The full offer presentation: dream outcome, value stack, guarantees,
 * scarcity and urgency. Used on the home page, the /offer page and inside
 * each customer quote (where `price` and the chosen bonuses are known).
 */
export function OfferStack({
  price,
  bonusIds,
  fastActionDeadline,
  fastActionOpen = true,
  showCta = true,
  compact = false,
}: {
  /** The quote total; when present the stack shows "total value vs your price". */
  price?: number;
  /** Bonuses included; defaults to all of them. */
  bonusIds?: readonly string[];
  /** ISO datetime for the fast-action bonus deadline on a specific quote. */
  fastActionDeadline?: string | null;
  fastActionOpen?: boolean;
  showCta?: boolean;
  compact?: boolean;
}) {
  const ids = bonusIds ?? offer.bonuses.map((b) => b.id);
  const bonuses = ids.map(bonusById).filter((b): b is NonNullable<typeof b> => Boolean(b));
  const valueOfBonuses = bonusTotal(ids);
  const totalValue = (price ?? 0) + coreValueTotal + valueOfBonuses;

  return (
    <div className="space-y-8">
      {!compact && (
        <div>
          <p className="eyebrow">What you actually get</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {offer.dreamOutcome.map((d) => (
              <li key={d} className="flex gap-3 text-sm">
                <Check />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Value stack */}
      <div className="card overflow-hidden">
        <div className="border-b border-white/10 px-5 py-4 sm:px-6">
          <h3 className="text-lg font-semibold">{offer.name}</h3>
          <p className="mt-1 text-sm text-mist-dim">Everything in the stack, and what each piece is worth on its own.</p>
        </div>
        <ul className="divide-y divide-white/5">
          {offer.core.map((c) => (
            <StackRow key={c.title} title={c.title} text={c.text} value={c.value > 0 ? money(c.value) : c.valueNote ?? "included"} />
          ))}
          {bonuses.map((b) => (
            <StackRow
              key={b.id}
              title={`${b.fastAction ? "⚡ " : "Bonus: "}${b.title}`}
              text={b.text}
              value={money(b.value)}
              highlight={!!b.fastAction}
              footnote={
                b.fastAction
                  ? fastActionDeadline
                    ? fastActionOpen
                      ? `Approve by ${formatDeadline(fastActionDeadline)} to keep this bonus.`
                      : "The fast-action window has closed; ask us about it."
                    : `Earned by approving within ${offer.urgency.fastActionHours} hours of receiving your quote.`
                  : undefined
              }
            />
          ))}
        </ul>
        <div className="space-y-1 border-t border-white/10 bg-white/[0.03] px-5 py-4 text-sm sm:px-6">
          {price !== undefined ? (
            <>
              <div className="flex justify-between text-mist-dim">
                <span>Your lighting as quoted</span>
                <span className="tabular-nums">{money(Math.round(price))}</span>
              </div>
              <div className="flex justify-between text-mist-dim">
                <span>Design, bonuses and guarantees</span>
                <span className="tabular-nums">{money(coreValueTotal + valueOfBonuses)}</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/10 pt-2">
                <span className="font-semibold">Total value</span>
                <span className="font-semibold tabular-nums line-through decoration-ember/70">{money(Math.round(totalValue))}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">Your price</span>
                <span className="font-display text-3xl font-semibold text-gold">{money(Math.round(price))}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">Bonuses and guarantees alone are worth</span>
                <span className="font-display text-2xl font-semibold text-gold tabular-nums">{money(coreValueTotal + valueOfBonuses)}</span>
              </div>
              <p className="text-xs text-mist-dim">On top of the lighting itself. Your price is only the lighting, quoted line by line after we see your home.</p>
            </>
          )}
        </div>
      </div>

      {/* Guarantees */}
      <div>
        <p className="eyebrow">Our guarantees</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {offer.guarantees.map((g) => (
            <div key={g.name} className="card p-5">
              <p className="font-semibold">{g.name}</p>
              <p className="mt-2 text-sm leading-relaxed text-mist-dim">{g.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scarcity + urgency + reason why */}
      <div className="card grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-sm leading-relaxed text-mist-dim">{offer.reasonWhy}</p>
          <p className="mt-3 text-sm font-semibold">
            <span className="text-gold">{offer.scarcity.slotsRemaining}</span> {offer.scarcity.periodLabel} ·{" "}
            <span className="text-gold">{offer.scarcity.foundingClientsRemaining}</span> of {offer.scarcity.foundingClientsTotal} founding-client bonuses left
          </p>
          <BookBy />
        </div>
        {showCta && (
          <Link href="/quote" className="btn btn-primary justify-self-start md:justify-self-end">
            {offer.cta}
          </Link>
        )}
      </div>
    </div>
  );
}

function StackRow({ title, text, value, highlight = false, footnote }: { title: string; text: string; value: string; highlight?: boolean; footnote?: string }) {
  return (
    <li className={`flex items-start justify-between gap-4 px-5 py-3 sm:px-6 ${highlight ? "bg-gold/[0.06]" : ""}`}>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-mist-dim">{text}</p>
        {footnote && <p className="mt-1 text-xs font-medium text-gold">{footnote}</p>}
      </div>
      <span className="shrink-0 text-sm tabular-nums text-mist-dim">{value}</span>
    </li>
  );
}

/** The calendar deadline, shown only while it is still ahead. Cached hourly so static pages can include it. */
async function BookBy() {
  "use cache";
  cacheLife("hours");
  const today = new Date().toISOString().slice(0, 10);
  if (offer.urgency.bookBy < today) return null;
  return <p className="mt-1 text-sm text-mist-dim">{offer.urgency.bookByLabel}.</p>;
}

function formatDeadline(iso: string) {
  return new Date(iso).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/** Thin bar above the header: one line of urgency and scarcity. Hidden once the booking deadline passes. */
export async function UrgencyBar() {
  "use cache";
  cacheLife("hours");
  const today = new Date().toISOString().slice(0, 10);
  if (offer.urgency.bookBy < today) return null;
  return (
    <div className="bg-gold text-night-950 print:hidden">
      <Link href="/offer" className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-5 py-2 text-center text-xs font-semibold sm:text-sm">
        <span>{offer.urgency.bookByLabel}.</span>
        <span className="hidden sm:inline">
          {offer.scarcity.slotsRemaining} {offer.scarcity.periodLabel}.
        </span>
        <span className="underline underline-offset-2">See the offer →</span>
      </Link>
    </div>
  );
}
