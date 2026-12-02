/**
 * The quote crew playbook: how to run a visit and present the urgent offer
 * in person. Shown only in the owner area at /admin/playbook. Edit freely;
 * keep the scarcity and deadline numbers in src/content/offer.ts truthful,
 * because the crew reads them out loud.
 */
export type PlaybookStep = {
  title: string;
  time: string;
  goal: string;
  do: string[];
  say?: string[];
};

export const playbook = {
  intro:
    "The website brings the lead. You close it at the house. Every visit follows the same seven steps, takes about 25 minutes, and ends with the customer approving the quote on their own phone before you drive away.",

  rules: [
    "Only quote real slot numbers. Check the count before you leave the truck. If it is not true, do not say it.",
    "Never promise an install date you do not have on the calendar.",
    "Build the quote in front of the customer. Hidden math kills trust; visible math closes.",
    "Never discount on your own. The discount field is the owner's. Use bonuses, not price, to move people.",
    "Always photograph the front, every side you will light, the palms and the outlet before you build the quote.",
    "The customer approves on their own phone. Do not approve for them.",
  ],

  steps: [
    {
      title: "Before you knock",
      time: "2 min",
      goal: "Know the house and the numbers before the door opens.",
      do: [
        "Open the builder on your phone and start a new quote with their name and address from the lead.",
        "Look at the street. Note the best house on it and whether this house can beat it.",
        "Check the real number of open install slots and the next two available dates.",
      ],
    },
    {
      title: "The door",
      time: "1 min",
      goal: "Earn ten minutes of their time and learn the dream outcome.",
      do: ["Smile, name, company, why you are here. Ask one question and then listen."],
      say: [
        "Hi, I'm {name} with SoFlo Christmas Lights. You asked us to come take a look. Can I walk the front with you for ten minutes?",
        "Before I measure anything: when people drive past in December, what do you want them to feel?",
      ],
    },
    {
      title: "The walk",
      time: "8 min",
      goal: "Measure, photograph and narrate. They should hear the design taking shape.",
      do: [
        "Pace or wheel the front, sides and back rooflines; count peaks and dormers.",
        "Count palms by height. Point at the tall ones and say they need a lift, so the price makes sense later.",
        "Photograph front, each lit side, palms, entry and the outlet. Add captions.",
        "Name what you would do as you go: “warm white on this line, wrap those three, a wreath on that gable.”",
      ],
      say: ["See how your roofline breaks here? That peak is where the eye lands from the street. That is the line we light first."],
    },
    {
      title: "Build the quote together",
      time: "5 min",
      goal: "Show every cost before they ask. No surprises, no negotiating.",
      do: [
        "Enter the numbers with the screen facing them. Watch the live total change as you add items.",
        "Walk the categories out loud: light rental, clips and controls, crew hours, ladders or lift, takedown, storage and the repair guarantee, travel, tax.",
        "If the total feels high to them, add nothing and remove nothing yet. Move to the offer.",
      ],
      say: [
        "Everything you see is the whole price. The lights are rented, so you never buy or store them. The crew, the ladders, the takedown and the repairs are all in there.",
      ],
    },
    {
      title: "Present the offer",
      time: "4 min",
      goal: "Stack value until the price feels small, then remove the risk.",
      do: [
        "Say the program name. Then go through the bonuses in order; each one answers the objection they were about to raise.",
        "State the three guarantees in plain words. Pause after the labor-free one.",
        "Give the reason why: founding season, 25 flagship homes, bonuses that end after that.",
        "Say the real number of slots left and the next available dates.",
        "Explain the fast-action bonus and the exact deadline the quote will show.",
      ],
      say: [
        "This is the Best House on the Block Program. Beyond the lights you are getting: next year locked at 65%, storm response before you call, a lights-on walkthrough on install night, $150 off per neighbor who books, and if you approve within 72 hours, the pathway stakes are on us.",
        "Three promises. If we miss your date, the labor is free. If you walk out at night and do not love it, we fix it or take it down and refund the deposit. If a bulb goes dark and we are not back within 48 hours, we credit you every day it stays dark.",
        "I have {slots} install slots left this season. The next two dates are {date1} and {date2}.",
      ],
    },
    {
      title: "The close",
      time: "3 min",
      goal: "They approve on their phone while you are standing there.",
      do: [
        "Save the quote. Tap “Copy customer link” and text it to them, or “Email quote to customer”.",
        "Ask them to open it and scroll to the bottom. Point out the fast-action deadline and the approve button.",
        "Once approved, collect the 50% deposit (Zelle, card or check) and put the date on the calendar in front of them.",
      ],
      say: [
        "Want me to hold {date1} for you? Open the text I just sent, type your name at the bottom and it is yours.",
        "If you need to talk it over, no problem. The link holds the price and the bonus until {deadline}. I will text you the day before it closes.",
      ],
    },
    {
      title: "After the visit",
      time: "2 min",
      goal: "Keep the window alive and the status accurate.",
      do: [
        "Set the quote status to Sent if they did not approve on the spot.",
        "Schedule a reminder text for 24 hours before the fast-action deadline.",
        "When they approve, confirm the deposit, update the slot count and send the install-date confirmation text.",
      ],
    },
  ] as PlaybookStep[],

  objections: [
    {
      objection: "That's more than I expected.",
      answer:
        "Agree, then re-anchor. “Most people picture a box of lights. This is the lights, the crew, the lift, the repairs, the takedown and the storage, and next year is 65% of this.” Then go quiet.",
    },
    {
      objection: "I need to talk to my spouse.",
      answer:
        "Never fight it. “Of course. The link I texted has the photos and every line, so you can show them tonight. The price and the pathway bonus hold until {deadline}.”",
    },
    {
      objection: "Let me think about it.",
      answer:
        "Ask what specifically. Usually it is price or trust. Answer that one thing, restate the guarantee that covers it, then: “I can hold {date1} until {deadline}, after that I give it to the next house.”",
    },
    {
      objection: "I can do it myself for a few hundred dollars.",
      answer:
        "“You can, and plenty of people do. What you are paying us for is the Saturday, the ladder and the January. And when a strand goes out on December 20th, you text us instead of climbing up.”",
    },
    {
      objection: "Someone quoted me cheaper.",
      answer:
        "“Ask them three things: are they insured for your roof, who fixes it when it goes dark, and who takes it down and stores it. If they do all three for less, take it.”",
    },
    {
      objection: "The HOA is strict.",
      answer:
        "“Tell me the rules and we design inside them. We can send your association a certificate of insurance today.”",
    },
  ],

  texts: [
    {
      when: "Right after the visit (if not approved on the spot)",
      message:
        "Hi {first}, great meeting you today. Here is your quote with the photos and every line: {link}. The price and the pathway bonus hold until {deadline}. Text me with any question.",
    },
    {
      when: "24 hours before the fast-action deadline",
      message:
        "Hi {first}, quick heads-up: the pathway bonus on your quote closes tomorrow at {time}. I still have {date1} open for you. Approve here if you want it: {link}",
    },
    {
      when: "After approval",
      message:
        "You're on the calendar for {date1}, {first}. Deposit received. We will text you the morning of install, and I will meet you at dusk for the walkthrough.",
    },
  ],
} as const;
