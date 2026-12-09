import type { RunResult } from "@/shared/domain"
import { exclusionLabels } from "../../../config/exclusion-labels"

/** Whether this answer counts in the numbers, and if not, why. */
export function answerStatus(result: RunResult): string {
  if (result.kind === "excluded") {
    return `Left out of the numbers, as an answer ${exclusionLabels[result.reason]}.`
  }
  if (result.question.role === "separate") {
    return `Left out of the headline, as an answer ${exclusionLabels.separate}.`
  }
  return "Counted in the numbers."
}
