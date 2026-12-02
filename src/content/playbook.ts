/**
 * The quote crew playbook: how to run a visit and present the offer in
 * person. Shown only in the owner area at /admin/playbook. Kept short on
 * purpose: the crew's job is to put lights up and, when the customer buys
 * it, take them down. Nothing here promises extra visits.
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
    "Our work is simple: we put the lights up. Taking them down is a paid add-on. Never promise visits, checks or adjustments that are not a line on the quote.",
    "Build the quote in front of the customer. Visible math closes.",
    "Photograph the front, every side you will light, the palms and the outlet before you build the quote.",
    "Use bonuses, not price, to move people. The discount field and the price override belong to the owner.",
    "The 72-hour window on the quote is the only deadline. Schedule the reminder text before you leave the street.",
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
      goal: "Show every cost before they ask, and sell the takedown.",
      do: [
        "Enter the numbers with the screen facing them and let them watch the total move.",
        "Read the categories out loud: light rental, clips and controls, crew hours, ladders or lift, storage and the service plan, travel, tax.",
        "Tick the January takedown add-on and show the line. If they balk, untick it and explain they take it down and we collect the bins.",
        "If the total feels high to them, change nothing else. Move to the offer.",
      ],
      say: [
        "This is the whole price. The lights are rented, so you never buy or store them. The crew, the ladders and the service plan are all in there.",
        "Takedown is its own line, {takedown}. Add it and in January it all disappears while you are at work. Skip it and you take it down, leave it in the bins we give you, and we pick them up.",
      ],
    },
    {
      title: "Present the offer",
      time: "4 min",
      goal: "Stack the value, then remove the risk.",
      do: [
        "Name the program. Walk the three bonuses in order; each answers the objection they were about to raise.",
        "State the two guarantees in plain words and pause after the labor-free one.",
        "Give the reason why: founding season, we want homes to photograph, so founding clients get bonuses we will not offer later.",
        "Point to the fast-action bonus and say the quote will show its exact deadline.",
      ],
      say: [
        "This is the Best House on the Block Program. Beyond the lights you get: next year locked at 65% of this price, $150 off next season for every neighbor who books, and if you approve within 72 hours, the pathway stakes are on us.",
        "Two promises. If we miss your install date, the labor is free. And what goes up matches the design you approved on the photo, or we fix it at no charge.",
      ],
    },
    {
      title: "The close",
      time: "3 min",
      goal: "They approve on their phone while you are there.",
      do: [
        "Save the quote and tap “Text quote to customer”. Your Messages app opens with their number and the message ready; hit send.",
        "Have them scroll to the bottom and point out the deadline and the approve button.",
        "Approved: agree on an install date, take the 50% deposit and send the confirmation text.",
        "Not yet: the quote is already marked Sent. Schedule the reminder text for 24 hours before the deadline shown on the quote.",
      ],
      say: [
        "Open the text I just sent, type your name at the bottom and you are on the calendar.",
        "If you need to talk it over, no problem. The link holds the price and the pathway bonus until {deadline}. I will text you the day before it closes.",
      ],
    },
  ] as PlaybookStep[],

  objections: [
    {
      objection: "That's more than I expected.",
      answer:
        "Agree, then re-anchor. “Most people picture a box of lights. This is the lights, the crew, the lift, the service plan and the storage, and next year is 65% of this.” Then go quiet.",
    },
    {
      objection: "Why is takedown extra?",
      answer:
        "“Because not everyone wants it. It is a second crew visit with the ladders, so we price it as its own line instead of hiding it in the total. Most people add it; the ones who don't just leave the lights in our bins.”",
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
        "“You can, and plenty of people do. What you are paying us for is the Saturday and the ladder. And when a strand goes out on December 20th, you text us instead of climbing up.”",
    },
    {
      objection: "Someone quoted me cheaper.",
      answer: "“Ask them two things: are they insured for your roof, and who comes back when it goes dark. If they do both for less, take it.”",
    },
    {
      objection: "The HOA is strict.",
      answer: "“Tell me the rules and we design inside them. We can send your association a certificate of insurance.”",
    },
  ],

  texts: [
    {
      when: "Right after the visit (if not approved on the spot)",
      message: "Hi {first}, great meeting you today. Here is your quote with the photos and every line: {link}. The price and the pathway bonus hold until {deadline}. Text me with any question.",
    },
    {
      when: "24 hours before the fast-action deadline (schedule it before you leave)",
      message: "Hi {first}, quick heads-up: the free pathway lights on your quote close tomorrow at {time}. Approve here if you want them: {link}",
    },
    {
      when: "After approval",
      message: "You're on the calendar for {date}, {first}. Deposit received. We will text you the morning of install and again once the lights are tested after dark.",
    },
  ],
} as const;
