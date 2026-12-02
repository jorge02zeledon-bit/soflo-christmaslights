/**
 * The Grand Slam Offer, structured the way Alex Hormozi's "$100M Offers"
 * lays it out. Everything here is editable copy and numbers; nothing is
 * computed. Keep scarcity and urgency numbers TRUE: update slotsRemaining
 * and bookBy as the season moves, or the offer loses its power fast.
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
  { title: "Season-long repair guarantee", text: "Any bulb or section fixed within 48 hours, free.", value: 0, valueNote: "included in your quote" },
  { title: "January takedown and labeled storage", text: "Scheduled around you. Nothing in your garage.", value: 0, valueNote: "included in your quote" },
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
    id: "storm-check",
    title: "Priority Storm Response",
    text: "After any named storm or wind event, we inspect and re-secure your display within 48 hours, before you call.",
    value: 200,
    objection: "What if the weather wrecks it?",
  },
  {
    id: "walkthrough",
    title: "Lights-On Walkthrough",
    text: "We meet you at dusk on install night and adjust anything you want changed, on the spot, at no charge.",
    value: 150,
    objection: "What if I don't love how it looks?",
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
    name: "Love It at Night Guarantee",
    text: "Walk out after dark on install night. If you don't love it, we change it free. If you still don't love it, we take it down and refund your deposit.",
  },
  {
    name: "Dark Bulb Guarantee",
    text: "Any outage fixed within 48 hours of your text, or we credit $25 for every day it stays dark.",
  },
];

export const offer = {
  /** M-A-G-I-C name: Magnet, Avatar, Goal, Interval, Container. */
  name: "The Best House on the Block Program",
  headline: "The most admired house on your street, lit in one visit, with zero ladders and zero risk.",
  subheadline:
    "We design it on a photo of your home, install it in a single afternoon, fix anything that goes dark within 48 hours, and take it all down in January. If we miss your scheduled install date, the installation labor is free.",

  /** Why we can afford to be this generous (the "reason why"). */
  reasonWhy:
    "This is our founding season in South Florida. We want 25 flagship homes we can photograph and point to next year, so the first 25 clients get bonuses we will not be able to offer again.",

  /** Dream outcome, in the customer's words. */
  dreamOutcome: [
    "Neighbors slow down to look at your house",
    "Your kids remember this December",
    "You never climb a ladder, untangle a strand or replace a bulb",
    "In January it disappears, labeled and stored, without you lifting a finger",
  ],

  /** What is included in every job. Values are what a customer would pay buying these separately. */
  core,

  /** Named bonuses. Each answers the next objection; `fastAction` ones are earned by approving quickly. */
  bonuses,

  /** Guarantees: reverse the risk. Keep them bold and keep them. */
  guarantees,

  /** Scarcity: real capacity, updated by hand through the season. */
  scarcity: {
    slotsRemaining: 7,
    periodLabel: "install slots left this season",
    foundingClientsTotal: 25,
    foundingClientsRemaining: 18,
  },

  /** Urgency: a real calendar deadline and a per-quote fast-action window. */
  urgency: {
    bookBy: "2026-12-12",
    bookByLabel: "Book by December 12 to be lit before the holidays",
    fastActionHours: 72,
  },

  /** The ask. */
  cta: "Claim one of the remaining slots",
} as const;

export const bonusById = (id: string): Bonus | undefined => offer.bonuses.find((b) => b.id === id);

export const bonusTotal = (ids: readonly string[]) => ids.reduce((sum, id) => sum + (bonusById(id)?.value ?? 0), 0);

export const coreValueTotal = offer.core.reduce((sum, c) => sum + c.value, 0);
