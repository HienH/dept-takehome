import {
  noUsage,
  type Fix,
  type StructuredModel,
} from "../../src/shared/domain"
import { findScenario, sampleQuestions } from "./answers"
import { businesses } from "./audit"

const { clearsight, northlight, harbour, meridian } = businesses

/**
 * A fake structured model: `reply` turns the prompt into the object a real
 * model would return, and the stage's own schema validates it. Model id
 * "sample", zero cost.
 */
function sampleModel(reply: (prompt: string) => unknown): StructuredModel {
  return {
    modelId: "sample",
    generate({ prompt, schema }) {
      return Promise.resolve({
        value: schema.parse(reply(prompt)),
        usage: noUsage,
      })
    },
  }
}

/** Returns the scripted questions; the stage checks one covers every group. */
export const sampleDrafter = sampleModel(() => ({
  questions: sampleQuestions,
}))

/** Returns the label scripted with the answer the prompt quotes. */
export const sampleLabeller = sampleModel(
  (prompt) => findScenario(prompt).label,
)

/** Every spelling the sample answers use, by chain. */
const chains = [
  {
    name: clearsight.name,
    spellings: [clearsight.name, "Clearsite Opticians"],
  },
  {
    name: northlight.name,
    spellings: [
      northlight.name,
      "Northlight Eyecare Camden",
      "Northlight Eyecare Westfield Stratford",
    ],
  },
  {
    name: harbour.name,
    spellings: [harbour.name, "Harbour Vision Canary Wharf"],
  },
  { name: meridian.name, spellings: [meridian.name] },
]

/** Every reason the sample answers give, by theme. */
const themes = [
  {
    name: "Easy to book",
    reasons: [
      "online booking",
      "evening slots this week",
      "slots this week",
      "same day slots bookable online",
      "short waits",
      "no walk-in queue",
      "no paperwork at the counter",
    ],
  },
  {
    name: "Opening hours",
    reasons: [
      "open every day",
      "open on Saturdays",
      "opens earlier on Sundays",
      "easy to fit around work",
    ],
  },
  {
    name: "A branch nearby",
    reasons: [
      "many branches",
      "most branches",
      "branch near you",
      "book the closest branch",
    ],
  },
  {
    name: "Thorough tests",
    reasons: [
      "thorough tests",
      "never rushed",
      "OCT scan included",
      "quieter than a shopping centre",
    ],
  },
  {
    name: "Children's eye tests",
    reasons: [
      "dedicated children's optometrist",
      "specialist children's optometrist",
      "suits a 7 year old",
    ],
  },
  {
    name: "NHS eye tests",
    reasons: ["NHS tests at every branch", "NHS option when booking online"],
  },
  {
    name: "Frames and lenses",
    reasons: [
      "large frame range",
      "trial daily lenses at the same appointment",
    ],
  },
]

/**
 * Keeps the spellings and reasons the prompt lists; the stage rejects a merge
 * that misses or adds one.
 */
export const sampleMerger = sampleModel((prompt) => {
  const lines = new Set(prompt.split("\n"))
  const listed = <T extends { name: string }>(
    groups: T[],
    items: (group: T) => string[],
  ) =>
    groups
      .map((group) => ({
        name: group.name,
        items: items(group).filter((item) => lines.has(item)),
      }))
      .filter((group) => group.items.length > 0)
  return {
    chains: listed(chains, (chain) => chain.spellings).map(
      ({ name, items }) => ({
        name,
        spellings: items,
      }),
    ),
    themes: listed(themes, (theme) => theme.reasons).map(({ name, items }) => ({
      name,
      reasons: items,
    })),
  }
})

const fixes: Fix[] = [
  {
    rank: 1,
    title: "Win the free NHS eye test answers",
    detail:
      "Clearsight was left out of most answers to the must-win free eye test question, and Northlight Eyecare was picked because every branch does NHS tests. Say plainly on the booking page and the branch pages that every Clearsight branch does free NHS eye tests, and get listed on the guides the answers cited.",
    horizon: "quick",
    evidence: [
      "free-eye-test--chatgpt--run1",
      "free-eye-test--chatgpt--run2",
      "free-eye-test--gemini--run1",
      "free-eye-test--gemini--run2",
      "free-eye-test--gemini--run3",
    ],
  },
  {
    rank: 2,
    title: "Give AI a booking link, not a homepage or a phone number",
    detail:
      "When Clearsight was named, some answers linked only to the homepage or gave a phone number, so the customer could not book from the answer. Make the booking page the page that branch listings and guides link to.",
    horizon: "quick",
    evidence: [
      "book-eye-test--chatgpt--run2",
      "eye-test-near-me--chatgpt--run2",
      "contact-lens-check--chatgpt--run1",
    ],
  },
  {
    rank: 3,
    title: "Publish Sunday opening and a children's eye test page",
    detail:
      "Clearsight was never named for Sunday eye tests and lost children's eye tests to Meridian Optical's specialist page. If branches open on Sundays or test young children, publish it with hours and age ranges.",
    horizon: "medium",
    evidence: [
      "eye-test-sunday--chatgpt--run1",
      "eye-test-sunday--gemini--run1",
      "childrens-eye-test--chatgpt--run2",
      "childrens-eye-test--gemini--run1",
    ],
  },
  {
    rank: 4,
    title: "Earn reviews on the London guides AI reads",
    detail:
      "For eye test near me, answers cited review sites and directories that list Northlight Eyecare and Harbour Vision but not Clearsight. Ask recent customers for reviews there and correct the directory listings.",
    horizon: "long",
    evidence: [
      "eye-test-near-me--chatgpt--run1",
      "eye-test-near-me--gemini--run1",
      "eye-test-near-me--gemini--run2",
    ],
  },
]

/** Returns the scripted plan; the stage checks every evidence id exists. */
export const samplePlanner = sampleModel(() => ({ fixes }))
