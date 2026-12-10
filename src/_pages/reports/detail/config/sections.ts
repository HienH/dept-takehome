/**
 * Every section's anchor and heading, in page order. The contents list reads
 * this too, so a link can never point at an anchor that moved. The headline's
 * heading is the finding itself; its title here is only the contents entry.
 */
export const sections = {
  scanned: { id: "scanned", title: "What was scanned" },
  headline: { id: "headline", title: "The finding" },
  baseline: { id: "baseline", title: "Baseline" },
  perQuestion: { id: "per-question", title: "Question by question" },
  whoWon: { id: "who-won", title: "Who won instead" },
  bookability: { id: "bookability", title: "Bookability" },
  labelQuality: { id: "label-quality", title: "How far to trust the labels" },
  claims: { id: "claims", title: "What the AI may have got wrong" },
  demand: { id: "demand", title: "Demand at risk" },
  plan: { id: "plan", title: "Action plan" },
  answers: { id: "answers", title: "Every answer" },
  howToRead: { id: "how-to-read", title: "How to read these numbers" },
  fullProduct: { id: "full-product", title: "What a full product would add" },
} as const
