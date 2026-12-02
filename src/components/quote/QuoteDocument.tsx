import type { QuoteRecord } from "@/lib/db";
import { formatMoney } from "@/lib/pricing";
import { business } from "@/content/site";
import { rates } from "@/content/rates";
import { OfferStack } from "@/components/OfferStack";

const STATUS_LABEL: Record<QuoteRecord["status"], string> = {
  draft: "Draft",
  sent: "Sent",
  approved: "Approved",
  declined: "Declined",
  expired: "Expired",
};

export function StatusPill({ status }: { status: QuoteRecord["status"] }) {
  const tone =
    status === "approved" ? "bg-holly/20 text-holly border-holly/40" : status === "sent" ? "bg-gold/15 text-gold border-gold/40" : status === "declined" || status === "expired" ? "bg-ember/15 text-ember border-ember/40" : "bg-white/5 text-mist-dim border-white/15";
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone}`}>{STATUS_LABEL[status]}</span>;
}

/** The itemized quote as the customer sees it. Shared by the owner view and the public page. */
export function QuoteDocument({ quote, showInternal = false, fastActionOpen = true }: { quote: QuoteRecord; showInternal?: boolean; fastActionOpen?: boolean }) {
  const b = quote.breakdown;
  const i = quote.inputs;
  const created = new Date(quote.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const valid = new Date(quote.validUntil + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <article className="card overflow-hidden print:border-0 print:bg-white print:text-black">
      <header className="flex flex-col gap-6 border-b border-white/10 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8 print:border-black/10">
        <div>
          <p className="eyebrow">Christmas lighting quote</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">{quote.customer.name}</h1>
          <p className="mt-1 text-mist-dim print:text-black/70">
            {quote.customer.address}
            {quote.customer.city ? `, ${quote.customer.city}` : ""}
          </p>
          <p className="mt-3 text-sm text-mist-dim print:text-black/70">
            Quote #{quote.id.toUpperCase()} · Prepared {created} · Valid through {valid}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-display text-xl font-semibold">
            SoFlo <span className="text-gold">Christmas Lights</span>
          </p>
          <p className="mt-1 text-sm text-mist-dim print:text-black/70">
            {business.phone}
            <br />
            {business.email}
          </p>
          <div className="mt-3">
            <StatusPill status={quote.status} />
          </div>
        </div>
      </header>

      {quote.photoIds.length > 0 && (
        <section className="border-b border-white/10 p-6 sm:p-8 print:border-black/10">
          <h2 className="text-lg font-semibold">Your property</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {quote.photoIds.map((pid) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={pid} src={`/api/photos/${pid}`} alt="Property photo" className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" />
            ))}
          </div>
        </section>
      )}

      <section className="border-b border-white/10 p-6 sm:p-8 print:border-black/10">
        <h2 className="text-lg font-semibold">What we measured</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Fact k="Property" v={`${i.stories}-story, ${i.roofType} roof`} />
          <Fact k="Roofline" v={`${i.rooflineFrontFt + i.rooflineSidesFt + i.rooflineBackFt} ft (${i.rooflineFrontFt} front · ${i.rooflineSidesFt} sides · ${i.rooflineBackFt} back)`} />
          <Fact k="Bulb color" v={i.bulbColor} />
          {i.peaks > 0 && <Fact k="Peaks & gables" v={String(i.peaks)} />}
          {i.palmsSmall + i.palmsMedium + i.palmsTall > 0 && <Fact k="Palms wrapped" v={`${i.palmsSmall + i.palmsMedium + i.palmsTall} (${i.palmsSmall} small · ${i.palmsMedium} medium · ${i.palmsTall} tall)`} />}
          {i.trees > 0 && <Fact k="Tree canopies" v={String(i.trees)} />}
          {i.wreathsSmall + i.wreathsLarge > 0 && <Fact k="Wreaths" v={`${i.wreathsSmall} small · ${i.wreathsLarge} large`} />}
          {i.garlandFt > 0 && <Fact k="Garland" v={`${i.garlandFt} ft`} />}
          {i.pathwayStakes > 0 && <Fact k="Pathway stakes" v={String(i.pathwayStakes)} />}
          {i.hedgeFt > 0 && <Fact k="Hedge lighting" v={`${i.hedgeFt} ft`} />}
          {i.megaTree !== "none" && <Fact k="Mega tree" v={i.megaTree} />}
          {i.archways > 0 && <Fact k="Archways" v={String(i.archways)} />}
          <Fact k="Controls" v={i.smartController ? "Smart controller with app" : "Dusk-to-dawn timer"} />
          <Fact k="Crew time" v={`${b.installHours} install hours${b.liftRequired ? ", lift required" : ""}`} />
        </dl>
      </section>

      {quote.offer.bonusIds.length > 0 && (
        <section className="border-b border-white/10 p-6 sm:p-8 print:border-black/10">
          <h2 className="text-lg font-semibold">Your offer</h2>
          <p className="mt-1 text-sm text-mist-dim print:text-black/70">What is included beyond the lights, and what it is worth.</p>
          <div className="mt-5">
            <OfferStack price={b.total} bonusIds={quote.offer.bonusIds} fastActionDeadline={quote.offer.fastActionDeadline} fastActionOpen={fastActionOpen} showCta={false} compact />
          </div>
        </section>
      )}

      <section className="p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Itemized costs</h2>
        <p className="mt-1 text-sm text-mist-dim print:text-black/70">
          Everything is included. You never buy, store or repair the lights.
        </p>
        <div className="mt-6 space-y-7">
          {b.categories.map((c) => (
            <div key={c.key}>
              <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2 print:border-black/10">
                <div>
                  <h3 className="font-semibold">{c.title}</h3>
                  <p className="text-xs text-mist-dim print:text-black/60">{c.description}</p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums">{formatMoney(c.subtotal)}</span>
              </div>
              <ul className="mt-2 divide-y divide-white/5 print:divide-black/5">
                {c.lines.map((l) => (
                  <li key={l.label} className="flex items-start justify-between gap-4 py-2 text-sm">
                    <div>
                      <p>{l.label}</p>
                      <p className="text-xs text-mist-dim print:text-black/60">{l.detail}</p>
                    </div>
                    <span className="shrink-0 tabular-nums text-mist-dim print:text-black/70">{formatMoney(l.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <dl className="mt-8 ml-auto max-w-sm space-y-2 text-sm">
          {b.minimumAdjustment > 0 && <Total k="Minimum service charge adjustment" v={formatMoney(b.minimumAdjustment)} hint="Brings the job to our seasonal minimum" />}
          <Total k="Subtotal" v={formatMoney(b.subtotal)} />
          {b.discount > 0 && <Total k={`Discount (${i.discountPercent}%)`} v={`−${formatMoney(b.discount)}`} />}
          {b.rush > 0 && <Total k="Rush install (within 7 days)" v={formatMoney(b.rush)} />}
          <Total k={`Sales tax on light & hardware rental (${Math.round(rates.tax.byCounty[i.county] * 100)}%)`} v={formatMoney(b.tax)} hint={`Applied to ${formatMoney(b.taxableAmount)}`} />
          {b.courtesyAdjustment !== 0 && (
            <>
              <Total k="Total as calculated" v={formatMoney(b.computedTotal)} />
              <Total
                k="Courtesy adjustment"
                v={`${b.courtesyAdjustment < 0 ? "−" : "+"}${formatMoney(Math.abs(b.courtesyAdjustment))}`}
                hint={b.courtesyAdjustment < 0 ? "A thank-you from the owner, on this quote only" : "Owner adjustment"}
              />
            </>
          )}
          <div className="flex items-baseline justify-between border-t border-white/15 pt-3 print:border-black/20">
            <dt className="text-base font-semibold">Season total</dt>
            <dd className="font-display text-3xl font-semibold text-gold print:text-black">{formatMoney(b.total)}</dd>
          </div>
          <Total k={`Deposit to reserve your date (${Math.round(rates.terms.depositShare * 100)}%)`} v={formatMoney(b.deposit)} />
          <Total k="Balance after lights are up" v={formatMoney(b.balance)} />
        </dl>

        {quote.notes && (
          <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm print:border-black/10">
            <p className="font-semibold">Notes</p>
            <p className="mt-1 whitespace-pre-line text-mist-dim print:text-black/70">{quote.notes}</p>
          </div>
        )}

        <div className="mt-8 grid gap-4 text-xs text-mist-dim sm:grid-cols-2 print:text-black/60">
          <p>
            <strong className="text-mist print:text-black">Included:</strong> seasonal rental of commercial-grade LED lights cut to your home, all clips and
            hardware, insured installation tested after dark, a service visit within 3 business days if anything goes dark, and labeled storage until next
            year. January takedown is an add-on; when it is not on this quote, you take the lights down and we collect the labeled bins.
          </p>
          <p>
            <strong className="text-mist print:text-black">Terms:</strong> a {Math.round(rates.terms.depositShare * 100)}% deposit reserves your install
            date; the balance is due once the display is lit. Returning clients re-install next season at a reduced rate because the lights are already cut
            to the home. Prices valid through {valid}.
          </p>
        </div>

        {showInternal && (
          <div className="mt-8 rounded-xl border border-gold/30 bg-gold/5 p-4 text-sm print:hidden">
            <p className="font-semibold text-gold">Owner only</p>
            <p className="mt-1 text-mist-dim">
              This quote is <strong className="text-mist">{(b.shareOfTargetIncome * 100).toFixed(2)}%</strong> of the target household income of{" "}
              {formatMoney(rates.targetHouseholdIncome).replace(".00", "")}. Floor is {Math.round(rates.minimumJobShareOfIncome * 100)}% (
              {formatMoney(rates.targetHouseholdIncome * rates.minimumJobShareOfIncome).replace(".00", "")}). Typical single-story jobs land between 1.5% and
              2.5%.
            </p>
          </div>
        )}
      </section>
    </article>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-white/5 py-1.5 print:border-black/5">
      <dt className="text-mist-dim print:text-black/60">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}

function Total({ k, v, hint }: { k: string; v: string; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-mist-dim print:text-black/70">
        {k}
        {hint && <span className="block text-xs opacity-70">{hint}</span>}
      </dt>
      <dd className="tabular-nums font-medium">{v}</dd>
    </div>
  );
}
