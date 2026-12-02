# SoFlo Christmas Lights

Marketing website for a South Florida Christmas light installation business.
Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home: hero, services, process, packages, gallery preview, reviews, service area, FAQ, quote form |
| `/residential` | Home-owner page: what's included, home services, packages, homeowner FAQ, quote form |
| `/commercial` | Business page: benefits, property types, commercial process, FAQ, commercial quote form |
| `/services` | All six services with details |
| `/pricing` | Three packages plus pricing notes |
| `/gallery` | Install gallery (illustrated placeholders until photos are added) |
| `/service-areas` | Cities served by county |
| `/faq` | Full FAQ with FAQ structured data |
| `/quote` | Quote request form |

| `/admin` | Owner area (passcode): list, create, edit, send and track quotes |
| `/q/[id]` | Customer's private quote page with photos, itemized costs and an approve button |

Also generated: `/sitemap.xml`, `/robots.txt`, a favicon and an Open Graph share image.

## Quote builder

Sign in at `/admin` (link in the footer, "Owner login") with `ADMIN_PASSCODE`.
"New quote" opens a phone-friendly form: take photos with the camera, enter
roofline feet, palms, wreaths, garland, yard pieces and options, and the price
updates live. Saving stores the quote in Postgres and opens the owner view,
where you can copy the customer link, email it (Resend), print it, change its
status or edit it. The customer link (`/q/<id>`) shows the photos, what was
measured, every cost line grouped by category, tax, total, deposit and an
"Approve quote" button that emails you.

### The offer

`src/content/offer.ts` holds the Grand Slam Offer (named after Alex Hormozi's
"$100M Offers" structure): name, headline, dream outcome, the value stack
with a dollar value per item, named bonuses (each answering an objection,
one of them a fast-action bonus), two guarantees and a
booking deadline. It is not shown on the public site. It renders inside every
customer quote, where the quote total is shown against the stacked value,
and the quote crew presents it in person following `/admin/playbook`
(content in `src/content/playbook.ts`).
In the quote builder the owner unticks any bonus not offered on that job and
sets the fast-action window. Keep `scarcity` and `urgency.bookBy` truthful
and update them through the season.

### How pricing works

All rates live in **`src/content/rates.ts`**: light rental per foot, palm
wraps by height, wreaths, garland, stakes, mega trees, clips and cords,
timer/smart controller, crew hourly rate and productivity, ladders, lift,
storage, in-season service plan, optional takedown add-on, owner price override, travel by county, insurance, rush, tax by county,
deposit share and validity days. The engine in `src/lib/pricing.ts` turns
measurements into itemized lines.

The pricing is calibrated around a target household income of $162,500
(`targetHouseholdIncome`). Every quote is floored at 1% of that income
($1,650, `minimumJobShareOfIncome`), so small jobs still make sense for a
professional crew, and the owner view shows each quote as a percentage of
that income. Typical single-story displays land around 1.5–2.5%.

Florida sales tax is applied to the rental portion (lights and hardware)
only, at the county rate in `rates.tax`. Confirm the treatment with your
accountant.

## Edit the content

Everything a business owner would change lives in one file:
**`src/content/site.ts`**. Phone, email, hours, social links, services, packages
and prices, why-us points, cities, FAQs and gallery captions all come from there.
Quote-form dropdown options live in `src/content/quote-options.ts`.

There is no reviews section yet. Once the first customers are in, add a
`testimonials` array to `site.ts` and a section on the home page.

### Adding real photos

Drop images into `public/gallery/` and set `src` on the matching entry in the
`gallery` array in `src/content/site.ts`, for example
`src: "/gallery/coral-gables.jpg"`. Entries without `src` show an illustrated
night scene instead.

## Quote form

The form posts to a Server Action (`src/app/actions/quote.ts`) that validates
the fields, drops spam using a honeypot field, and emails the request through
[Resend](https://resend.com). Without `RESEND_API_KEY` and `QUOTE_TO_EMAIL`
set, submissions are logged to the server console so the site still works.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Deploy

Push to GitHub and import the repository in Vercel. Set these environment
variables in the Vercel project:

- `NEXT_PUBLIC_SITE_URL`: your production URL
- `RESEND_API_KEY`, `QUOTE_TO_EMAIL`, `QUOTE_FROM_EMAIL`: quote form delivery
- `ADMIN_PASSCODE`: owner login for the quote builder
- `DATABASE_URL`: Neon Postgres connection string (tables are created on first use)

The marketing pages need no database; the quote builder needs `DATABASE_URL`.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build
- `npm run start`: serve the production build
- `npm run lint`: ESLint
