/**
 * Every section's anchor and heading. The contents list reads this too, so a
 * link can never point at an anchor that moved. The headline's heading is the
 * finding itself; its title here is only the contents entry.
 */
export const sections = {
  headline: { id: "headline", title: "Does AI recommend us?" },
  whoWon: { id: "who-won", title: "Who does AI recommend?", level: 2 },
  whyWon: { id: "why-won", title: "Why them?", level: 2 },
  perQuestion: {
    id: "per-question",
    title: "Does AI mention us for each question?",
    level: 2,
  },
  bookability: {
    id: "bookability",
    title: "When we are recommended, can people book us?",
    level: 2,
  },
  claims: {
    id: "claims",
    title: "What does AI say about booking us?",
    level: 2,
  },
  demand: { id: "demand", title: "What is it costing us?", level: 2 },
  plan: { id: "plan", title: "Action plan" },
  mustWinHints: {
    id: "must-win-hints",
    title: "Why the AI left you out of must-win answers",
  },
  sites: { id: "sites", title: "Sites the AI trusts" },
  checkFacts: { id: "check-facts", title: "Check what the AI says about you" },
  questionsAsked: { id: "questions-asked", title: "The questions we asked" },
  answers: { id: "answers", title: "Every answer" },
  labelQuality: { id: "label-quality", title: "How far to trust the labels" },
  howToRead: { id: "how-to-read", title: "How to read these numbers" },
  fullProduct: { id: "full-product", title: "What a full product would add" },
} as const

type SectionKey = keyof typeof sections

interface PartConfig {
  id: string
  title: string
  summary: string
  sections: readonly SectionKey[]
}

/**
 * The audit tab after the finding: the questions a commercial reader asks, in
 * order, each its own section with an h2.
 */
export const auditQuestions = [
  sections.whoWon,
  sections.whyWon,
  sections.perQuestion,
  sections.bookability,
  sections.claims,
  sections.demand,
]

/**
 * The parts that group h3 sections under one h2: the plan on the actions tab,
 * every answer on the questions tab, the limits on the limits tab.
 */
export const parts = {
  method: {
    id: "method",
    title: "Limits and next steps",
    summary:
      "How far to trust the labels, the limits of the numbers, and what a full product would add.",
    sections: ["labelQuality", "howToRead", "fullProduct"],
  },
  act: {
    id: "act",
    title: "What to fix",
    summary:
      "Fixes ranked from quick wins to long term, each linked to the answers that support it, then what the AI said when asked why it left you out of must-win answers, the sites to get listed on and the facts to check.",
    sections: ["plan", "mustWinHints", "sites", "checkFacts"],
  },
  questions: {
    id: "questions",
    title: "Questions",
    summary:
      "Every answer the numbers come from, then the questions we asked and how much each one counts.",
    sections: ["answers", "questionsAsked"],
  },
} as const satisfies Record<string, PartConfig>
