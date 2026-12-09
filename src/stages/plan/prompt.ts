import type { MetricsFile } from "../../shared/domain"

/** Bump `promptVersions.planner` in config whenever this text changes. */
export function plannerSystem(runsPerQuestion: number): string {
  return `You draft the action plan for an AI booking audit.

The audit asked ChatGPT and Gemini the questions a ready-to-book customer asks about one service in one city, ${runsPerQuestion} runs each, two turns per run. It counted how often the brand was named (turn 1), how often it was picked when the AI was asked to choose (turn 2), who won instead and why, which domains were cited, whether the answer linked to the brand's booking page (bookability 0 to 2, what the API answer showed), and how much search demand is at risk (an estimate).

Rules:
- Use only the findings you are given. Never invent numbers, businesses, reasons or facts.
- Every fix names the finding it answers and lists as evidence the answer ids that support it, copied exactly from the list given. An answer id reads <question id>--<engine>--run<n>.
- Rank the fixes from quick wins (rank 1) to long-term work. Horizon: quick = days, medium = weeks, long = months.
- Give only as many fixes as the findings support. Titles are short; details are plain English for a commercial reader.`
}

export function planPrompt(metrics: MetricsFile, answerIds: string[]): string {
  return [
    "Findings (metrics.json):",
    JSON.stringify(metrics, null, 2),
    "Answer ids in this run:",
    answerIds.join("\n"),
  ].join("\n\n")
}
