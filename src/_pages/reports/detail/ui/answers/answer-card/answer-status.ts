import type { RunResult } from "@/shared/domain"

type ExclusionReason = Extract<RunResult, { kind: "excluded" }>["reason"]

const exclusionReasons: Record<ExclusionReason, string> = {
  failed: "a turn failed after every retry",
  notCollected: "a turn was not collected",
  noSearch: "web search did not run on turn 1",
  labelFailed: "labelling failed",
  awaitingHandCheck: "the two checks disagree, so it waits for a hand check",
}

/** Whether this answer counts in the numbers, and if not, why. */
export function answerStatus(result: RunResult): string {
  if (result.kind === "excluded") {
    return `Left out of the numbers: ${exclusionReasons[result.reason]}.`
  }
  if (result.question.role === "separate") {
    return "Wider demand: counted on its own line, not in the headline."
  }
  return "Counted in the numbers."
}
