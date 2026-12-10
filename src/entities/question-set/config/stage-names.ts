import type { PipelineStage } from "@/shared/domain"

/** What each stage of the run does, as the progress list names it. */
export const stageNames = {
  run: "Ask ChatGPT and Gemini",
  label: "Label the answers",
  competitors: "Merge the competitors",
  count: "Count the results",
  plan: "Draft the action plan",
  eval: "Score the labeller against the answer key",
} as const satisfies Record<PipelineStage, string>
