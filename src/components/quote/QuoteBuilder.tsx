"use client";

import Link from "next/link";
import { startTransition, useActionState, useMemo, useRef, useState } from "react";
import { deletePhoto, saveQuote, type SaveQuoteState } from "@/app/actions/quotes";
import { rates, type County, type MegaTreeSize, type RoofType } from "@/content/rates";
import type { Customer, QuoteOffer } from "@/lib/db";
import { offer } from "@/content/offer";
import { computeQuote, defaultInputs, formatMoney, type QuoteInputs } from "@/lib/pricing";

type Photo = { file: File; url: string; caption: string };

export type BuilderInitial = {
  id: string;
  customer: Customer;
  inputs: QuoteInputs;
  notes: string;
  offer: QuoteOffer;
  existingPhotoIds: string[];
};

const COUNTIES = Object.keys(rates.fees.travelByCounty) as County[];
const ROOFS = Object.keys(rates.lights.roofMultiplier) as RoofType[];
const MEGA = Object.keys(rates.lights.megaTree) as MegaTreeSize[];
const COLORS = ["Warm white", "Cool white", "Red & white", "Multicolor", "Red & green", "Blue & white", "Custom"];

export function QuoteBuilder({ initial }: { initial?: BuilderInitial }) {
  const [inputs, setInputs] = useState<QuoteInputs>({ ...defaultInputs, ...initial?.inputs });
  const [overrideOpen, setOverrideOpen] = useState((initial?.inputs?.priceOverride ?? 0) > 0);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState<SaveQuoteState, FormData>(saveQuote, {});
  const formRef = useRef<HTMLFormElement>(null);
  const quote = useMemo(() => computeQuote(inputs), [inputs]);

  const set = <K extends keyof QuoteInputs>(key: K, value: QuoteInputs[K]) => setInputs((s) => ({ ...s, [key]: value }));
  const num = (key: keyof QuoteInputs) => (e: React.ChangeEvent<HTMLInputElement>) => set(key, Number(e.target.value) as never);

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    setBusy(true);
    setPhotoError(null);
    try {
      const next: Photo[] = [];
      const failed: string[] = [];
      for (const file of Array.from(list).slice(0, 12 - photos.length)) {
        try {
          const compressed = await compressImage(file);
          next.push({ file: compressed, url: URL.createObjectURL(compressed), caption: "" });
        } catch {
          failed.push(file.name || "photo");
        }
      }
      setPhotos((p) => [...p, ...next]);
      if (failed.length) {
        setPhotoError(
          `Couldn't read ${failed.length === 1 ? "this photo" : `${failed.length} photos`} (${failed.join(", ")}). Take it again with “Take photo”, or on iPhone set Settings → Camera → Formats → Most Compatible and retry.`,
        );
      }
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    for (const p of photos) {
      fd.append("photos", p.file, p.file.name);
      fd.append("photoCaptions", p.caption);
    }
    startTransition(() => formAction(fd));
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="pb-32">
      {initial && <input type="hidden" name="quoteId" value={initial.id} />}

      <Block title="Customer" hint="Who the quote is for and where the lights go.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input className="input" name="customerName" required defaultValue={initial?.customer.name} autoComplete="off" />
          </Field>
          <Field label="Phone">
            <input className="input" name="customerPhone" type="tel" defaultValue={initial?.customer.phone} autoComplete="off" />
          </Field>
          <Field label="Email (for sending the quote)">
            <input className="input" name="customerEmail" type="email" defaultValue={initial?.customer.email} autoComplete="off" />
          </Field>
          <Field label="City">
            <input className="input" name="customerCity" defaultValue={initial?.customer.city} autoComplete="off" />
          </Field>
          <Field label="Property address" className="sm:col-span-2">
            <input className="input" name="customerAddress" required defaultValue={initial?.customer.address} autoComplete="off" />
          </Field>
          <Field label="County (travel & tax)">
            <select className="input" name="county" value={inputs.county} onChange={(e) => set("county", e.target.value as County)}>
              {COUNTIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </div>
      </Block>

      <Block title="Photos" hint="Snap the front, each side you'll light, the palms and the power outlet. They appear on the customer's quote.">
        <div className="flex flex-wrap gap-3">
          <label className="btn btn-primary cursor-pointer">
            {busy ? "Processing…" : "Take photo"}
            <input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} disabled={busy} />
          </label>
          <label className="btn btn-ghost cursor-pointer">
            Choose from gallery
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} disabled={busy} />
          </label>
          <span className="self-center text-xs text-mist-dim">{photos.length + (initial?.existingPhotoIds.length ?? 0)} / 12</span>
        </div>
        <p className="mt-2 text-xs text-mist-dim">Any size is fine. Photos are shrunk on your phone before upload, so big camera shots work on cellular.</p>
        {photoError && (
          <p className="mt-3 rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm" role="alert">
            {photoError}
          </p>
        )}
        {(photos.length > 0 || (initial?.existingPhotoIds.length ?? 0) > 0) && (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {initial?.existingPhotoIds.map((pid) => (
              <li key={pid} className="relative overflow-hidden rounded-xl border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/photos/${pid}`} alt="" className="aspect-[4/3] w-full object-cover" />
                <button
                  type="button"
                  className="absolute right-2 top-2 rounded-full bg-night-950/80 px-2 py-1 text-xs text-mist hover:bg-ember"
                  onClick={() => {
                    if (!confirm("Remove this photo from the quote?")) return;
                    const fd = new FormData();
                    fd.set("photoId", pid);
                    fd.set("quoteId", initial.id);
                    startTransition(() => {
                      void deletePhoto(fd);
                    });
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
            {photos.map((p, idx) => (
              <li key={p.url} className="overflow-hidden rounded-xl border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" className="aspect-[4/3] w-full object-cover" />
                <div className="flex gap-1 p-1.5">
                  <input
                    className="input px-2 py-1 text-xs"
                    placeholder="Caption"
                    value={p.caption}
                    onChange={(e) => setPhotos((list) => list.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))}
                  />
                  <button type="button" className="rounded-lg px-2 text-xs text-mist-dim hover:text-ember" onClick={() => setPhotos((list) => list.filter((_, i) => i !== idx))}>
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <Block title="Property & roofline" hint="Measure with a wheel or pace it off: one long stride is about 3 ft.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Stories">
            <select className="input" name="stories" value={inputs.stories} onChange={(e) => set("stories", Number(e.target.value) as 1 | 2 | 3)}>
              <option value={1}>1 story</option>
              <option value={2}>2 stories</option>
              <option value={3}>3+ stories</option>
            </select>
          </Field>
          <Field label="Roof type">
            <select className="input" name="roofType" value={inputs.roofType} onChange={(e) => set("roofType", e.target.value as RoofType)}>
              {ROOFS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
          <Field label="Bulb color">
            <select className="input" name="bulbColor" value={inputs.bulbColor} onChange={(e) => set("bulbColor", e.target.value)}>
              {COLORS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <NumField label="Front roofline (ft)" name="rooflineFrontFt" value={inputs.rooflineFrontFt} onChange={num("rooflineFrontFt")} step={5} />
          <NumField label="Side rooflines (ft)" name="rooflineSidesFt" value={inputs.rooflineSidesFt} onChange={num("rooflineSidesFt")} step={5} />
          <NumField label="Back roofline (ft)" name="rooflineBackFt" value={inputs.rooflineBackFt} onChange={num("rooflineBackFt")} step={5} />
          <NumField label="Peaks, gables & dormers" name="peaks" value={inputs.peaks} onChange={num("peaks")} />
        </div>
      </Block>

      <Block title="Palms & trees" hint="Small under 15 ft, medium 15–25 ft, tall over 25 ft (needs a lift).">
        <div className="grid gap-4 sm:grid-cols-4">
          <NumField label="Small palms" name="palmsSmall" value={inputs.palmsSmall} onChange={num("palmsSmall")} />
          <NumField label="Medium palms" name="palmsMedium" value={inputs.palmsMedium} onChange={num("palmsMedium")} />
          <NumField label="Tall palms" name="palmsTall" value={inputs.palmsTall} onChange={num("palmsTall")} />
          <NumField label="Tree canopies" name="trees" value={inputs.trees} onChange={num("trees")} />
        </div>
      </Block>

      <Block title="Wreaths, garland & ground" hint="Garland along columns, railings and doorways. Stakes about every 3 ft of path.">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <NumField label="Wreaths 24–36 in" name="wreathsSmall" value={inputs.wreathsSmall} onChange={num("wreathsSmall")} />
          <NumField label="Wreaths 48 in+" name="wreathsLarge" value={inputs.wreathsLarge} onChange={num("wreathsLarge")} />
          <NumField label="Garland (ft)" name="garlandFt" value={inputs.garlandFt} onChange={num("garlandFt")} step={5} />
          <NumField label="Pathway stakes" name="pathwayStakes" value={inputs.pathwayStakes} onChange={num("pathwayStakes")} />
          <NumField label="Hedge lighting (ft)" name="hedgeFt" value={inputs.hedgeFt} onChange={num("hedgeFt")} step={5} />
        </div>
      </Block>

      <Block title="Yard displays" hint="Statement pieces. Mega trees need a 12 ft clear circle and a nearby outlet.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Mega tree">
            <select className="input" name="megaTree" value={inputs.megaTree} onChange={(e) => set("megaTree", e.target.value as MegaTreeSize)}>
              {MEGA.map((m) => (
                <option key={m} value={m}>
                  {m === "none" ? "None" : m}
                </option>
              ))}
            </select>
          </Field>
          <NumField label="Lit archways" name="archways" value={inputs.archways} onChange={num("archways")} />
        </div>
      </Block>

      <Block title="Options & terms">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm has-[:checked]:border-gold">
            <input type="checkbox" name="smartController" checked={inputs.smartController} onChange={(e) => set("smartController", e.target.checked)} className="h-4 w-4 accent-[#f6c453]" />
            Smart controller with phone app (+{formatMoney(rates.hardware.smartController - rates.hardware.timer).replace(".00", "")} over a timer)
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm has-[:checked]:border-gold">
            <input type="checkbox" name="rush" checked={inputs.rush} onChange={(e) => set("rush", e.target.checked)} className="h-4 w-4 accent-[#f6c453]" />
            Rush: install within 7 days (+{Math.round(rates.fees.rushShare * 100)}%)
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input type="hidden" name="takedown" value={inputs.takedown ? "true" : "false"} />
            <input type="checkbox" checked={inputs.takedown} onChange={(e) => set("takedown", e.target.checked)} className="h-4 w-4 accent-[#f6c453]" />
            January takedown add-on (crew hours plus a second ladder or lift visit; off means they take it down and we collect the bins)
          </label>
          <NumField label="Discount (%)" name="discountPercent" value={inputs.discountPercent} onChange={num("discountPercent")} max={50} />
          <Field label="Quote valid for (days)">
            <input className="input" name="validDays" type="number" min={1} max={90} defaultValue={rates.terms.quoteValidDays} inputMode="numeric" />
          </Field>
          <Field label="Notes for the customer" className="sm:col-span-2">
            <textarea className="input min-h-24" name="notes" rows={3} defaultValue={initial?.notes} placeholder="Outlet on the east side of the garage. HOA requires warm white only. Install window Nov 18–22." />
          </Field>
        </div>
      </Block>

      <Block title="Offer stack" hint="Bonuses the customer sees on their quote with dollar values. Untick anything you don't want to give on this job. Present it the way the crew playbook says.">
        <p className="mb-4 text-xs">
          <Link href="/admin/playbook" className="font-semibold text-gold" target="_blank">
            Open the crew playbook →
          </Link>
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {offer.bonuses.map((b) => (
            <label key={b.id} className="flex items-start gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm has-[:checked]:border-gold">
              <input
                type="checkbox"
                name="bonuses"
                value={b.id}
                defaultChecked={initial ? initial.offer.bonusIds.includes(b.id) : true}
                className="mt-0.5 h-4 w-4 accent-[#f6c453]"
              />
              <span>
                <span className="font-medium">
                  {b.fastAction ? "⚡ " : ""}
                  {b.title}
                </span>{" "}
                <span className="text-mist-dim">(${b.value} value)</span>
                <span className="block text-xs text-mist-dim">{b.text}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Fast-action window (hours from now)">
            <input className="input" name="fastActionHours" type="number" min={0} max={720} defaultValue={offer.urgency.fastActionHours} inputMode="numeric" />
          </Field>
        </div>
      </Block>

      {/* Live breakdown */}
      <Block title="Live estimate" hint="Updates as you type. The customer sees every line.">
        <ul className="divide-y divide-white/5 text-sm">
          {quote.categories.map((c) => (
            <li key={c.key} className="flex items-center justify-between py-2">
              <span className="text-mist-dim">{c.title}</span>
              <span className="tabular-nums">{formatMoney(c.subtotal)}</span>
            </li>
          ))}
          {quote.minimumAdjustment > 0 && (
            <li className="flex items-center justify-between py-2 text-gold">
              <span>Minimum service charge adjustment</span>
              <span className="tabular-nums">{formatMoney(quote.minimumAdjustment)}</span>
            </li>
          )}
          {quote.discount > 0 && (
            <li className="flex items-center justify-between py-2">
              <span className="text-mist-dim">Discount</span>
              <span className="tabular-nums">−{formatMoney(quote.discount)}</span>
            </li>
          )}
          {quote.rush > 0 && (
            <li className="flex items-center justify-between py-2">
              <span className="text-mist-dim">Rush</span>
              <span className="tabular-nums">{formatMoney(quote.rush)}</span>
            </li>
          )}
          <li className="flex items-center justify-between py-2">
            <span className="text-mist-dim">Sales tax on rental portion</span>
            <span className="tabular-nums">{formatMoney(quote.tax)}</span>
          </li>
          {quote.courtesyAdjustment !== 0 && (
            <li className="flex items-center justify-between py-2 text-gold">
              <span>Courtesy adjustment (your override)</span>
              <span className="tabular-nums">{quote.courtesyAdjustment < 0 ? "−" : "+"}{formatMoney(Math.abs(quote.courtesyAdjustment))}</span>
            </li>
          )}
        </ul>

        {/* Owner price override */}
        <input type="hidden" name="priceOverride" value={overrideOpen ? inputs.priceOverride : 0} />
        {overrideOpen ? (
          <div className="mt-4 rounded-xl border border-gold/30 bg-gold/5 p-4">
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Charge this client (season total incl. tax)">
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={1}
                  value={inputs.priceOverride || ""}
                  onChange={(e) => set("priceOverride", Number(e.target.value) || 0)}
                  onFocus={(e) => e.target.select()}
                  aria-label="Override price"
                />
              </Field>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setOverrideOpen(false);
                  set("priceOverride", 0);
                }}
              >
                Remove override
              </button>
            </div>
            <p className="mt-2 text-xs text-mist-dim">
              Engine price is {formatMoney(quote.computedTotal)}. The customer sees a “Courtesy adjustment” line with the difference and the price you typed as their total.
            </p>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-ghost mt-4"
            onClick={() => {
              set("priceOverride", Math.max(0, Math.floor(quote.computedTotal / 50) * 50));
              setOverrideOpen(true);
            }}
          >
            Override price as a favor
          </button>
        )}
        <p className="mt-4 text-xs text-mist-dim">
          {quote.installHours} crew hours{quote.liftRequired ? ", lift required" : ""}
        </p>
      </Block>

      {state.error && (
        <p className="mx-auto mt-6 max-w-5xl rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm" role="alert">
          {state.error}
        </p>
      )}

      {/* Sticky total bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <div>
            <p className="text-xs text-mist-dim">Season total incl. tax{quote.courtesyAdjustment !== 0 ? " · overridden" : ""}</p>
            <p className="font-display text-2xl font-semibold text-gold">
              {formatMoney(quote.total)}
              {quote.courtesyAdjustment !== 0 && <span className="ml-2 text-sm font-normal text-mist-dim line-through">{formatMoney(quote.computedTotal)}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={initial ? `/admin/quotes/${initial.id}` : "/admin"} className="btn btn-ghost hidden sm:inline-flex">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={pending || busy}>
              {pending ? "Saving…" : initial ? "Save changes" : "Save quote"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Block({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto mt-6 max-w-5xl">
      <div className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        {hint && <p className="mt-1 text-xs text-mist-dim">{hint}</p>}
        <div className="mt-4">{children}</div>
      </div>
    </section>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

function NumField({ label, name, value, onChange, step = 1, max }: { label: string; name: string; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; step?: number; max?: number }) {
  return (
    <Field label={label}>
      <input className="input" name={name} type="number" inputMode="numeric" min={0} max={max} step={step} value={value} onChange={onChange} onFocus={(e) => e.target.select()} />
    </Field>
  );
}

/** Upload target per photo. The server allows a little more; the body limit covers 12 of these. */
const PHOTO_TARGET_BYTES = 850_000;

/**
 * Shrink a camera photo on the phone before upload: decode (with EXIF rotation),
 * scale down, and re-encode as JPEG, stepping quality and size down until it is
 * under the target. Throws when the browser cannot decode the file (for example
 * HEIC on a non-Apple browser) so the caller can tell the owner instead of
 * uploading a huge original that the server would reject.
 */
async function compressImage(file: File): Promise<File> {
  const source = await decodeImage(file);
  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  let maxSide = 1600;
  let quality = 0.82;
  let best: Blob | null = null;
  for (let attempt = 0; attempt < 7; attempt++) {
    const blob = await encodeJpeg(source, maxSide, quality);
    if (!blob) break;
    best = blob;
    if (blob.size <= PHOTO_TARGET_BYTES) break;
    if (quality > 0.6) quality -= 0.1;
    else maxSide = Math.round(maxSide * 0.8);
  }
  if ("close" in source) source.close();
  if (!best) throw new Error("encode failed");
  return new File([best], name, { type: "image/jpeg" });
}

type Decoded = ImageBitmap | HTMLImageElement;

async function decodeImage(file: File): Promise<Decoded> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    /* fall through to the <img> path, which Safari uses for HEIC */
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    if (!img.naturalWidth) throw new Error("empty image");
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}

function encodeJpeg(source: Decoded, maxSide: number, quality: number): Promise<Blob | null> {
  const w = "naturalWidth" in source ? source.naturalWidth : source.width;
  const h = "naturalHeight" in source ? source.naturalHeight : source.height;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}
