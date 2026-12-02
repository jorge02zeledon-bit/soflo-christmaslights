/**
 * The quote crew playbook: how to run a visit and present the offer in
 * person. Shown only in the owner area at /admin/playbook. Kept short on
 * purpose: nothing here needs tracking or updating through the season.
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
    "The website brings the lead. You close it at the house. Five steps, about twenty minutes, and the customer approves the quote on their own phone before you drive away.",

  rules: [
    "Build the quote in front of the customer. Visible math closes.",
    "Photograph the front, every side you will light, the palms and the outlet before you build the quote.",
    "Use bonuses, not price, to move people. The discount field belongs to the owner.",
    "Promise only what the quote shows. The 72-hour window on the quote is the only deadline.",
  ],

  steps: [
    {
      title: "The door",
      time: "2 min",
      goal: "Get ten minutes and learn what they want to feel.",
      do: ["Start a new quote on your phone with their name and address.", "Introduce yourself, ask one question, then listen."],
      say: [
        "Hi, I'm {name} with SoFlo Christmas Lights. You asked us to take a look. Can I walk the front with you for ten minutes?",
        "Before I measure anything: when people drive past in December, what do you want them to feel?",
      ],
    },
    {
      title: "The walk",
      time: "6 min",
      goal: "Measure, photograph and narrate the design.",
      do: [
        "Pace the rooflines you will light. Count peaks, palms by height, and note the outlet.",
        "Take the photos and add a short caption to each.",
        "Say what you would do as you go: “warm white on this line, wrap those three palms, a wreath on that gable.”",
      ],
      say: ["See how your roofline breaks here? That peak is where the eye lands from the street. That is the line we light first."],
    },
    {
      title: "Build the quote together",
      time: "5 min",
      goal: "Show every cost before they ask.",
      do: [
        "Enter the numbers with the screen facing them and let them watch the total move.",
        "Read the categories out loud: light rental, clips and controls, crew hours, ladders or lift, takedown and storage, repairs, travel, tax.",
        "If the total feels high to them, change nothing. Move to the offer.",
      ],
      say: ["This is the whole price. The lights are rented, so you never buy or store them. The crew, the ladders, the takedown and the repairs are all in there."],
    },
    {
      title: "Present the offer",
      time: "4 min",
      goal: "Stack the value, then remove the risk.",
      do: [
        "Name the program. Walk the bonuses in order; each answers the objection they were about to raise.",
        "State the three guarantees in plain words and pause after the labor-free one.",
        "Give the reason why: founding season, we want homes to photograph, so founding clients get bonuses we will not offer later.",
        "Point to the fast-action bonus and say the quote will show its exact deadline.",
      ],
      say: [
        "This is the Best House on the Block Program. Beyond the lights you get: next year locked at 65%, storm response before you call, a lights-on walkthrough on install night, $150 off per neighbor who books, and if you approve within 72 hours, the pathway stakes are on us.",
        "Three promises. If we miss your date, the labor is free. If you walk out at night and do not love it, we fix it or take it down and refund the deposit. If a bulb goes dark and we are not back within 48 hours, we credit you every day it stays dark.",
      ],
    },
    {
      title: "The close",
      time: "3 min",
      goal: "They approve on their phone while you are there.",
      do: [
        "Save the quote, tap “Copy customer link” and text it to them.",
        "Have them scroll to the bottom and point out the deadline and the approve button.",
        "Once approved, agree on an install date, take the 50% deposit and send the confirmation text. If they want to think, set the status to Sent and leave it with them.",
      ],
      say: [
        "Open the text I just sent, type your name at the bottom and you are on the calendar.",
        "If you need to talk it over, no problem. The link holds the price and the pathway bonus until {deadline}.",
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
      answer: "Never fight it. “Of course. The link has the photos and every line, so you can show them tonight. The price and the pathway bonus hold until {deadline}.”",
    },
    {
      objection: "Let me think about it.",
      answer: "Ask what specifically. It is usually price or trust. Answer that one thing, restate the guarantee that covers it, and remind them of the deadline on the quote.",
    },
    {
      objection: "I can do it myself for a few hundred dollars.",
      answer:
        "“You can, and plenty of people do. What you are paying us for is the Saturday, the ladder and the January. And when a strand goes out on December 20th, you text us instead of climbing up.”",
    },
    {
      objection: "Someone quoted me cheaper.",
      answer: "“Ask them three things: are they insured for your roof, who fixes it when it goes dark, and who takes it down and stores it. If they do all three for less, take it.”",
    },
    {
      objection: "The HOA is strict.",
      answer: "“Tell me the rules and we design inside them. We can send your association a certificate of insurance today.”",
    },
  ],

  texts: [
    {
      when: "Right after the visit (if not approved on the spot)",
      message: "Hi {first}, great meeting you today. Here is your quote with the photos and every line: {link}. The price and the pathway bonus hold until {deadline}. Text me with any question.",
    },
    {
      when: "After approval",
      message: "You're on the calendar for {date}, {first}. Deposit received. We will text you the morning of install, and I will meet you at dusk for the walkthrough.",
    },
  ],
} as const;
