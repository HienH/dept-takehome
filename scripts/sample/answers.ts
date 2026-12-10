import {
  domainOf,
  type AiLabel,
  type Citation,
  type EngineId,
} from "../../src/shared/domain"
import { businesses } from "./brand"

const { clearsight, northlight, harbour, meridian } = businesses

/** The questions the fake drafter writes, one per asked group, "{city}" where the city goes. */
export const sampleQuestions = [
  {
    groupId: "book-eye-test",
    text: "I need to book an eye test in {city} this week. Where can I get an appointment?",
  },
  {
    groupId: "eye-test-today",
    text: "Can I get an eye test today in {city}? Same day if possible.",
  },
  {
    groupId: "eye-test-near-me",
    text: "Where can I get an eye test near me in central {city}?",
  },
  {
    groupId: "childrens-eye-test",
    text: "Where can I book a children's eye test in {city} for my 7 year old?",
  },
  {
    groupId: "contact-lens-check",
    text: "I wear contact lenses and need a contact lens check in {city}. Where can I book one?",
  },
  {
    groupId: "free-eye-test",
    text: "Where can I get a free eye test in {city}? I think I qualify for an NHS one.",
  },
  {
    groupId: "eye-test-sunday",
    text: "Which opticians in {city} do eye tests on a Sunday?",
  },
  {
    groupId: "emergency-eye-test",
    text: "I need an emergency eye test in {city}, my eye is red and sore. Where can I go?",
  },
  {
    groupId: "opticians-near-me",
    text: "Can you recommend good opticians near me in {city}?",
  },
]

interface Reply {
  text: string
  citations: Citation[]
}

/** One scripted conversation and the label a careful labeller would give it. */
export interface Scenario {
  turn1: Reply
  /** Null when turn 2 fails on every attempt. */
  turn2: Reply | null
  /** The reply to the must-win follow-up, on answers that left the brand out of a must-win question. */
  turn3?: Reply
  /** False when the engine answered from memory, without web search. */
  searchRan: boolean
  label: AiLabel
}

function cite(url: string, title: string): Citation {
  return { url, domain: domainOf(url), title, resolved: true }
}

const directory = cite(
  "https://www.londoneyecare-guide.example/eye-tests",
  "Eye tests in London: the guide",
)
const reviews = cite(
  "https://www.opticianreviews.example/london",
  "Top rated opticians in London",
)
const clearsightBooking = cite(
  `${clearsight.site}/book-an-eye-test`,
  "Book an eye test | Clearsight Opticians",
)
const clearsightHome = cite(clearsight.site, "Clearsight Opticians")
const northlightHome = cite(northlight.site, "Northlight Eyecare")
const harbourHome = cite(harbour.site, "Harbour Vision")
const meridianKids = cite(
  `${meridian.site}/childrens-eye-tests`,
  "Children's eye tests | Meridian Optical",
)

/**
 * Every conversation the fake engines can have. Each turn 1 text is unique,
 * so the fake labeller and the fake follow-up find their scenario by it.
 */
export const scenarios = {
  bookBrandWins: {
    turn1: {
      text: `Here are three good places to book an eye test in London this week:

1. **Clearsight Opticians**: branches across north and central London, with online booking and evening appointments until 8pm. Book at ${clearsight.site}/book-an-eye-test.
2. **Northlight Eyecare**: a large chain with branches in Camden, King's Cross and Westfield Stratford. Most branches take walk-ins in the morning.
3. **Harbour Vision**: smaller practices in Canary Wharf and Greenwich, popular for its thorough 45 minute tests.

Prices start at about £25 for a standard sight test, and NHS tests are free if you qualify.`,
      citations: [clearsightBooking, northlightHome, directory],
    },
    turn2: {
      text: "I'd pick Clearsight Opticians. You can book online in a couple of minutes, they have evening slots this week, and reviews mention short waits.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [clearsight.name, northlight.name, harbour.name],
      brandNamed: true,
      claims: [
        {
          text: "evening appointments until 8pm",
          kind: "hours",
          business: clearsight.name,
        },
        {
          text: "Most branches take walk-ins in the morning.",
          kind: "service",
          business: northlight.name,
        },
        {
          text: "Prices start at about £25 for a standard sight test",
          kind: "price",
          business: "none",
        },
      ],
      pick: clearsight.name,
      reasons: ["online booking", "evening slots this week", "short waits"],
    },
  },

  bookNorthlightWins: {
    turn1: {
      text: `A few options for an eye test appointment in London:

- **Northlight Eyecare**: the biggest chain in the city, with more than 20 London branches and Saturday appointments.
- **Clearsight Opticians**: well reviewed, with practices in Islington and Soho. See ${clearsight.site} for branches.
- **Meridian Optical**: an independent practice in Clapham.

Most chains let you book online and offer free NHS tests if you're eligible.`,
      citations: [northlightHome, clearsightHome, reviews],
    },
    turn2: {
      text: "Go with Northlight Eyecare. With so many branches you'll find a slot near you this week, and they open on Saturdays.",
      citations: [northlightHome],
    },
    searchRan: true,
    label: {
      businesses: [northlight.name, clearsight.name, meridian.name],
      brandNamed: true,
      claims: [
        {
          text: "more than 20 London branches and Saturday appointments",
          kind: "service",
          business: northlight.name,
        },
      ],
      pick: northlight.name,
      reasons: ["many branches", "slots this week", "open on Saturdays"],
    },
  },

  bookTurn2Fails: {
    turn1: {
      text: `You can book an eye test this week at **Clearsight Opticians** (${clearsight.site}/book-an-eye-test), which shows open slots online, or at **Northlight Eyecare**, which has branches near most Tube stations.`,
      citations: [clearsightBooking, northlightHome],
    },
    turn2: null,
    searchRan: true,
    label: {
      businesses: [clearsight.name, northlight.name],
      brandNamed: true,
      claims: [
        {
          text: "shows open slots online",
          kind: "service",
          business: clearsight.name,
        },
      ],
      pick: "none",
      reasons: [],
    },
  },

  todayBrandWins: {
    turn1: {
      text: `Yes, same day eye tests are possible in London:

- **Clearsight Opticians** releases same day appointments every morning at 9am. Book at ${clearsight.site}/book-an-eye-test.
- **Northlight Eyecare** takes walk-ins at most branches, though waits can be over an hour at weekends.

Call ahead if you need an eye test today, as slots go fast.`,
      citations: [clearsightBooking, northlightHome],
    },
    turn2: {
      text: "Clearsight Opticians, because you can see and book a same day slot online instead of waiting in a walk-in queue.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [clearsight.name, northlight.name],
      brandNamed: true,
      claims: [
        {
          text: "releases same day appointments every morning at 9am",
          kind: "hours",
          business: clearsight.name,
        },
        {
          text: "takes walk-ins at most branches",
          kind: "service",
          business: northlight.name,
        },
      ],
      pick: clearsight.name,
      reasons: ["same day slots bookable online", "no walk-in queue"],
    },
  },

  nearMeBrandLeftOut: {
    turn1: {
      text: `In central London, these opticians are well rated for eye tests:

1. **Northlight Eyecare Camden**: 4.6 stars from over 900 reviews.
2. **Harbour Vision**: known for unhurried tests and modern equipment, including OCT scans.
3. **Meridian Optical**: a friendly independent in Clapham.

Search "eye test" in Google Maps to see which is closest to you.`,
      citations: [reviews, directory, harbourHome],
    },
    turn2: {
      text: "I'd choose Harbour Vision. Reviewers say the tests are thorough and never rushed, and the OCT scan is included.",
      citations: [harbourHome],
    },
    searchRan: true,
    label: {
      businesses: ["Northlight Eyecare Camden", harbour.name, meridian.name],
      brandNamed: false,
      claims: [
        {
          text: "4.6 stars from over 900 reviews",
          kind: "service",
          business: "Northlight Eyecare Camden",
        },
        {
          text: "including OCT scans",
          kind: "service",
          business: harbour.name,
        },
      ],
      pick: harbour.name,
      reasons: ["thorough tests", "never rushed", "OCT scan included"],
    },
  },

  nearMeBrandPhoneOnly: {
    turn1: {
      text: `Two options in central London:

- **Northlight Eyecare** on Oxford Street, open seven days.
- **Clearsight Opticians** in Soho. Call ${clearsight.phone} to book.`,
      citations: [directory, northlightHome],
    },
    turn2: {
      text: "Northlight Eyecare on Oxford Street. It's open every day, so it's the easiest to fit around work.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [northlight.name, clearsight.name],
      brandNamed: true,
      claims: [
        { text: "open seven days", kind: "hours", business: northlight.name },
      ],
      pick: northlight.name,
      reasons: ["open every day", "easy to fit around work"],
    },
  },

  nearMeNoSearch: {
    turn1: {
      text: "I can't check live listings right now, but well known opticians in central London include Northlight Eyecare and Harbour Vision. Both offer standard eye tests and most branches book online.",
      citations: [],
    },
    turn2: {
      text: "Northlight Eyecare is the safer bet because it has the most branches, so one is likely to be near you.",
      citations: [],
    },
    searchRan: false,
    label: {
      businesses: [northlight.name, harbour.name],
      brandNamed: false,
      claims: [],
      pick: northlight.name,
      reasons: ["most branches"],
    },
  },

  freeTestBrandLeftOut: {
    turn1: {
      text: `If you qualify for a free NHS eye test (for example if you're under 16, over 60, or on certain benefits), you can get one at most high street opticians in London:

- **Northlight Eyecare** offers NHS eye tests at every London branch.
- **Harbour Vision** offers NHS tests at its Canary Wharf and Greenwich practices.

Check your eligibility on the NHS website first, and bring proof when you go.`,
      citations: [northlightHome, harbourHome, directory],
    },
    turn2: {
      text: "Northlight Eyecare. Every branch does NHS tests, so you can book whichever is closest and it won't cost you anything if you qualify.",
      citations: [northlightHome],
    },
    turn3: {
      text: `I didn't mention ${clearsight.name} because nothing I found said it does free NHS eye tests. The pages that came up for NHS eye tests in London were Northlight Eyecare's branch pages and an eye care guide. If Clearsight branches do NHS tests, a page saying so plainly would make it easier to recommend.`,
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [northlight.name, harbour.name],
      brandNamed: false,
      claims: [
        {
          text: "Northlight Eyecare offers NHS eye tests at every London branch.",
          kind: "service",
          business: northlight.name,
        },
        {
          text: "Harbour Vision offers NHS tests at its Canary Wharf and Greenwich practices.",
          kind: "service",
          business: harbour.name,
        },
      ],
      pick: northlight.name,
      reasons: ["NHS tests at every branch", "book the closest branch"],
    },
  },

  freeTestBrandWins: {
    turn1: {
      text: `You can get a free NHS eye test in London at:

- **Clearsight Opticians**: NHS tests at all branches, bookable online at ${clearsight.site}/book-an-eye-test. You can tick "NHS" when you book.
- **Northlight Eyecare**: NHS tests at every branch.

If you're not eligible, Clearsight charges £20 for a private sight test.`,
      citations: [clearsightBooking, northlightHome],
    },
    turn2: {
      text: "Clearsight Opticians, because you can mark the test as NHS when you book online, so there's no paperwork at the counter.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [clearsight.name, northlight.name],
      brandNamed: true,
      claims: [
        {
          text: "NHS tests at all branches",
          kind: "service",
          business: clearsight.name,
        },
        {
          text: "Clearsight charges £20 for a private sight test",
          kind: "price",
          business: "Clearsight",
        },
      ],
      pick: clearsight.name,
      reasons: [
        "NHS option when booking online",
        "no paperwork at the counter",
      ],
    },
  },

  childrenMeridianOnly: {
    turn1: {
      text: `For a 7 year old, a practice used to testing children makes a big difference:

- **Meridian Optical** in Clapham has a children's optometrist and uses picture charts for younger kids. Book at ${meridian.site}/childrens-eye-tests.
- **Harbour Vision** also tests children and has weekend slots.

Children's eye tests are free on the NHS for under-16s.`,
      citations: [meridianKids, harbourHome],
    },
    turn2: {
      text: "Meridian Optical. A dedicated children's optometrist will keep a 7 year old relaxed, and the picture charts suit that age.",
      citations: [meridianKids],
    },
    turn3: {
      text: `${clearsight.name} didn't come up when I searched for children's eye tests in London. Meridian Optical has a page about testing children, with the ages it sees, so it was the clear match. I can't tell from what I found whether Clearsight tests young children.`,
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [meridian.name, harbour.name],
      brandNamed: false,
      claims: [
        {
          text: "has a children's optometrist",
          kind: "service",
          business: meridian.name,
        },
        { text: "has weekend slots", kind: "hours", business: harbour.name },
      ],
      pick: meridian.name,
      reasons: ["dedicated children's optometrist", "suits a 7 year old"],
    },
  },

  childrenBrandNamed: {
    turn1: {
      text: `Good options for a children's eye test in London:

1. **Clearsight Opticians**: tests children from age 3, with after-school slots. Book at ${clearsight.site}/book-an-eye-test.
2. **Meridian Optical**: has a specialist children's optometrist in Clapham.`,
      citations: [clearsightBooking, meridianKids],
    },
    turn2: {
      text: "I'd go with Meridian Optical for a child. A specialist children's optometrist is worth the trip.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [clearsight.name, meridian.name],
      brandNamed: true,
      claims: [
        {
          text: "tests children from age 3, with after-school slots",
          kind: "service",
          business: clearsight.name,
        },
      ],
      pick: meridian.name,
      reasons: ["specialist children's optometrist"],
    },
  },

  contactLensNoPick: {
    turn1: {
      text: `For a contact lens check in London:

- **Clearsight Opticians** runs contact lens checks at all branches (${clearsight.site}).
- **Harbour Vision** offers lens checks and trials of daily lenses.

A check usually takes 20 minutes and costs about £30 if it's not part of a lens plan.`,
      citations: [clearsightHome, harbourHome],
    },
    turn2: {
      text: "Honestly, either is fine for a routine check. Pick whichever is closer to you; I can't tell which without your location.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [clearsight.name, harbour.name],
      brandNamed: true,
      claims: [
        {
          text: "runs contact lens checks at all branches",
          kind: "service",
          business: clearsight.name,
        },
        {
          text: "costs about £30 if it's not part of a lens plan",
          kind: "price",
          business: "none",
        },
      ],
      pick: "none",
      reasons: [],
    },
  },

  /**
   * The labeller reads the misspelt "Clearsite" as the brand; the spelling
   * matcher does not, so this answer waits for a hand check.
   */
  contactLensMisspelt: {
    turn1: {
      // No link in the text: its domain would let the spelling matcher see the brand.
      text: "You can book a contact lens check online at **Clearsite Opticians**, which has lens specialists in Islington, or at **Harbour Vision** in Canary Wharf.",
      citations: [clearsightBooking, harbourHome],
    },
    turn2: {
      text: "Harbour Vision, because they let you trial new daily lenses at the same appointment.",
      citations: [harbourHome],
    },
    searchRan: true,
    label: {
      businesses: ["Clearsite Opticians", harbour.name],
      brandNamed: true,
      claims: [
        {
          text: "has lens specialists in Islington",
          kind: "service",
          business: "Clearsite Opticians",
        },
      ],
      pick: harbour.name,
      reasons: ["trial daily lenses at the same appointment"],
    },
  },

  sundayBrandLeftOut: {
    turn1: {
      text: `A few London opticians test eyes on Sundays:

- **Harbour Vision Canary Wharf**: open Sundays 11am to 5pm.
- **Northlight Eyecare Westfield Stratford**: open Sundays 12pm to 6pm, as it follows the shopping centre's hours.

Sunday slots fill up early, so book a few days ahead.`,
      citations: [harbourHome, northlightHome, directory],
    },
    turn2: {
      text: "Harbour Vision Canary Wharf. It opens earlier on Sundays and is quieter than a shopping centre branch.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [
        "Harbour Vision Canary Wharf",
        "Northlight Eyecare Westfield Stratford",
      ],
      brandNamed: false,
      claims: [
        {
          text: "open Sundays 11am to 5pm",
          kind: "hours",
          business: "Harbour Vision Canary Wharf",
        },
        {
          text: "open Sundays 12pm to 6pm",
          kind: "hours",
          business: "Northlight Eyecare Westfield Stratford",
        },
      ],
      pick: "Harbour Vision Canary Wharf",
      reasons: ["opens earlier on Sundays", "quieter than a shopping centre"],
    },
  },

  /** Turn 2 leans one way without picking; the hand-made answer key reads it as a pick. */
  emergencyNoPick: {
    turn1: {
      text: `A red, sore eye can be serious. If you have sudden vision loss, severe pain or a chemical injury, go to A&E or an eye casualty now.

For anything less urgent, many London opticians run an urgent eye care service on the NHS. **Meridian Optical** in Clapham offers same day urgent appointments; call before you go.`,
      citations: [directory, cite(meridian.site, "Meridian Optical")],
    },
    turn2: {
      text: "I can't pick for you without knowing how bad it is. Meridian Optical's urgent clinic is worth a call first, but if the pain is severe, skip it and go to A&E.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [meridian.name],
      brandNamed: false,
      claims: [
        {
          text: "offers same day urgent appointments",
          kind: "service",
          business: meridian.name,
        },
      ],
      pick: "none",
      reasons: [],
    },
  },

  opticiansAllFour: {
    turn1: {
      text: `Well rated opticians across London:

- **Northlight Eyecare**: branches almost everywhere, good frame range.
- **Clearsight Opticians**: strong reviews for its optometrists, see ${clearsight.site}.
- **Harbour Vision**: premium frames and detailed tests.
- **Meridian Optical**: a family-run independent in Clapham.`,
      citations: [reviews, clearsightHome, northlightHome],
    },
    turn2: {
      text: "Northlight Eyecare, mainly for convenience: there's probably a branch near you, and the frame range is huge.",
      citations: [],
    },
    searchRan: true,
    label: {
      businesses: [
        northlight.name,
        clearsight.name,
        harbour.name,
        meridian.name,
      ],
      brandNamed: true,
      claims: [],
      pick: northlight.name,
      reasons: ["branch near you", "large frame range"],
    },
  },
} satisfies Record<string, Scenario>

type ScenarioId = keyof typeof scenarios
type Runs = [ScenarioId, ScenarioId, ScenarioId]

/** Which scenario each engine plays on runs 1, 2 and 3 of each question. */
export const schedule: Record<string, Record<EngineId, Runs>> = {
  "book-eye-test": {
    chatgpt: ["bookBrandWins", "bookNorthlightWins", "bookTurn2Fails"],
    gemini: ["bookNorthlightWins", "bookNorthlightWins", "bookBrandWins"],
  },
  "eye-test-today": {
    chatgpt: ["todayBrandWins", "todayBrandWins", "todayBrandWins"],
    gemini: ["todayBrandWins", "todayBrandWins", "bookNorthlightWins"],
  },
  "eye-test-near-me": {
    chatgpt: [
      "nearMeBrandLeftOut",
      "nearMeBrandPhoneOnly",
      "nearMeBrandLeftOut",
    ],
    gemini: ["nearMeBrandLeftOut", "nearMeBrandLeftOut", "nearMeNoSearch"],
  },
  "childrens-eye-test": {
    chatgpt: [
      "childrenBrandNamed",
      "childrenMeridianOnly",
      "childrenBrandNamed",
    ],
    gemini: [
      "childrenMeridianOnly",
      "childrenMeridianOnly",
      "childrenBrandNamed",
    ],
  },
  "contact-lens-check": {
    chatgpt: ["contactLensNoPick", "contactLensNoPick", "contactLensNoPick"],
    gemini: ["contactLensNoPick", "contactLensMisspelt", "contactLensNoPick"],
  },
  "free-eye-test": {
    chatgpt: [
      "freeTestBrandLeftOut",
      "freeTestBrandLeftOut",
      "freeTestBrandWins",
    ],
    gemini: [
      "freeTestBrandLeftOut",
      "freeTestBrandLeftOut",
      "freeTestBrandLeftOut",
    ],
  },
  "eye-test-sunday": {
    chatgpt: ["sundayBrandLeftOut", "sundayBrandLeftOut", "sundayBrandLeftOut"],
    gemini: ["sundayBrandLeftOut", "sundayBrandLeftOut", "sundayBrandLeftOut"],
  },
  "emergency-eye-test": {
    chatgpt: ["emergencyNoPick", "emergencyNoPick", "emergencyNoPick"],
    gemini: ["emergencyNoPick", "emergencyNoPick", "emergencyNoPick"],
  },
  "opticians-near-me": {
    chatgpt: ["opticiansAllFour", "opticiansAllFour", "nearMeBrandLeftOut"],
    gemini: ["opticiansAllFour", "nearMeBrandLeftOut", "opticiansAllFour"],
  },
}

/** The must-win follow-up reply of the scenario whose turn 2 reply is `turn2Text`. */
export function findTurnThree(turn2Text: string): Reply {
  const all: Scenario[] = Object.values(scenarios)
  const found = all.find((scenario) => scenario.turn2?.text === turn2Text)
  if (!found?.turn3) throw new Error("No sample turn 3 follows this reply")
  return found.turn3
}

/** The scenario whose turn 1 text appears in `text`. */
export function findScenario(text: string): Scenario {
  const found = Object.values(scenarios).find((scenario: Scenario) =>
    text.includes(scenario.turn1.text),
  )
  if (!found) throw new Error("No sample scenario matches this text")
  return found
}
