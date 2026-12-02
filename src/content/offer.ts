/**
 * The Grand Slam Offer, structured the way Alex Hormozi's "$100M Offers"
 * lays it out. Everything here is editable copy and numbers; nothing is
 * computed. There is no slot count or calendar deadline to maintain: the
 * only urgency is the per-quote fast-action window, which runs by itself.
 *
 * Value equation: (Dream outcome × Perceived likelihood) ÷ (Time delay × Effort & sacrifice).
 * Each part of the offer below exists to push one of those four levers.
 */
export type CoreItem = { title: string; text: string; value: number; valueNote?: string };
export type Bonus = { id: string; title: string; text: string; value: number; objection: string; fastAction?: boolean };
export type Guarantee = { name: string; text: string };

const core: CoreItem[] = [
  { title: "Custom lighting design on a photo of your home", text: "You approve the exact lines and colors before install day.", value: 150 },
  { title: "Commercial-grade C9 LED lights, cut to your rooflines", text: "Not store strands. Brighter, cooler, and they last.", value: 0, valueNote: "included in your quote" },
  { title: "Insured two-person crew, installed in one visit", text: "Tested after dark the same night.", value: 0, valueNote: "included in your quote" },
  { title: "In-season service visits", text: "A dark bulb or section fixed within 3 business days, no extra charge.", value: 0, valueNote: "included in your quote" },
  { title: "Labeled off-season storage", text: "Nothing in your garage. Add January takedown and you never touch a ladder.", value: 0, valueNote: "included in your quote" },
];

const bonuses: Bonus[] = [
  {
    id: "price-lock",
    title: "Next-Season Price Lock",
    text: "Re-install next year at 65% of this year's price, locked in writing, no matter what lights or labor cost then.",
    value: 600,
    objection: "What will this cost me every year?",
  },
  {
    id: "referral",
    title: "Neighbor Credit",
    text: "$150 off next season for every neighbor on your street who books with us. Three neighbors and next year is nearly free.",
    value: 450,
    objection: "Is there anything in it for me?",
  },
  {
    id: "fast-pathway",
    title: "Fast-Action Bonus: Lit Pathway",
    text: "Approve your quote within the fast-action window and we add up to 20 pathway stakes to the front walk, free.",
    value: 180,
    objection: "Why decide now?",
    fastAction: true,
  },
];

const guarantees: Guarantee[] = [
  {
    name: "On-Time or Labor-Free Guarantee",
    text: "If we miss the install date we scheduled with you, for any reason other than a named storm, your installation labor is free. You still get the lights.",
  },
  {
    name: "Approved Design Guarantee",
    text: "What goes up matches the design you approved on the photo of your home. If it doesn't, we fix it at no charge.",
  },
];

export const offer = {
  /** M-A-G-I-C name: Magnet, Avatar, Goal, Interval, Container. */
  name: "The Best House on the Block Program",
  headline: "The most admired house on your street, lit in one visit, with zero ladders and zero risk.",
  subheadline:
    "We design it on a photo of your home, install it in a single afternoon and come back if anything goes dark. Add January takedown and it disappears without you lifting a finger. If we miss your scheduled install date, the installation labor is free.",

  /** Why we can afford to be this generous (the "reason why"). */
  reasonWhy:
    "This is our founding season in South Florida. We want homes we can photograph and point to next year, so founding clients get bonuses we will not offer again once we are established.",

  /** Dream outcome, in the customer's words. */
  dreamOutcome: [
    "Neighbors slow down to look at your house",
    "Your kids remember this December",
    "You never climb a ladder, untangle a strand or replace a bulb",
    "Add takedown and in January it disappears, labeled and stored, without you lifting a finger",
  ],

  /** What is included in every job. Values are what a customer would pay buying these separately. */
  core,

  /** Named bonuses. Each answers the next objection; `fastAction` ones are earned by approving quickly. */
  bonuses,

  /** Guarantees: reverse the risk. Keep them bold and keep them. */
  guarantees,

  /** Urgency: a per-quote fast-action window, set automatically when a quote is sent. */
  urgency: {
    fastActionHours: 72,
  },

  /** The ask. */
  cta: "Get my quote",
} as const;

export const bonusById = (id: string): Bonus | undefined => offer.bonuses.find((b) => b.id === id);

export const bonusTotal = (ids: readonly string[]) => ids.reduce((sum, id) => sum + (bonusById(id)?.value ?? 0), 0);

export const coreValueTotal = offer.core.reduce((sum, c) => sum + c.value, 0);
