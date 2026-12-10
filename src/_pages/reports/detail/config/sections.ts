/**
 * Every section's anchor and heading. The contents list reads this too, so a
 * link can never point at an anchor that moved. The headline's heading is the
 * finding itself; its title here is only the contents entry.
 */
export const sections = {
  headline: { id: "headline", title: "The finding" },
  whoWon: { id: "who-won", title: "Who won instead" },
  perQuestion: { id: "per-question", title: "Question by question" },
  bookability: { id: "bookability", title: "Could they book?" },
  demand: { id: "demand", title: "Demand at risk" },
  plan: { id: "plan", title: "Action plan" },
  claims: { id: "claims", title: "What the AI may have got wrong" },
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
 * The report's parts. The audit tab shows why, evidence and method, in that
 * order, after the finding; the actions tab shows act.
 */
export const parts = {
  why: {
    id: "why",
    title: "Why customers go elsewhere",
    summary:
      "Who the AI picked instead and why, which questions the brand loses, and whether its answers could be booked.",
    sections: ["whoWon", "perQuestion", "bookability"],
  },
  evidence: {
    id: "evidence",
    title: "Check the evidence",
    summary:
      "Details the AI stated that a person should check, and every answer the numbers come from.",
    sections: ["claims", "answers"],
  },
  method: {
    id: "method",
    title: "Limits and next steps",
    summary:
      "How far to trust the labels, the limits of the numbers, and what a full product would add. What was asked, where and when is on the scan details tab.",
    sections: ["labelQuality", "howToRead", "fullProduct"],
  },
  act: {
    id: "act",
    title: "What it costs and what to fix",
    summary:
      "The searches at risk each month, and the fixes ranked from quick wins to long term. Each fix links to the answers on the audit tab that support it.",
    sections: ["demand", "plan"],
  },
} as const satisfies Record<string, PartConfig>

/** The audit tab's parts, in page order; the contents list follows this. */
export const auditParts = [parts.why, parts.evidence, parts.method]
