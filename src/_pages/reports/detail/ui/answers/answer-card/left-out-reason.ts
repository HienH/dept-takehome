import type { RunResult } from "@/shared/domain"
import { exclusionLabels } from "../../../config/exclusion-labels"

/**
 * Why an answer is not in the headline numbers, or null when it is: left out
 * of every number, or kept out of the headline as a separate question.
 */
export function leftOutReason(result: RunResult): string | null {
  if (result.kind === "excluded") {
    return `Left out of the numbers, as an answer ${exclusionLabels[result.reason]}.`
  }
  if (result.question.role === "separate") {
    return `Left out of the headline, as an answer ${exclusionLabels.separate}.`
  }
  return null
}
