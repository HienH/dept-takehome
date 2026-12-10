import type { RunResult } from "@/shared/domain"
import { exclusionLabels } from "../../../config/exclusion-labels"

/**
 * The answer in one line: whether the brand was named and who was picked,
 * then whether it counts in the numbers, and if not, why.
 */
export function answerStatus(result: RunResult, brand: string): string {
  if (result.kind === "excluded") {
    return `Left out of the numbers, as an answer ${exclusionLabels[result.reason]}.`
  }
  const named = `${brand} ${result.named ? "named" : "not named"}`
  const picked = result.pick === "none" ? "no one" : result.pick
  const counted =
    result.question.role === "separate"
      ? `Left out of the headline, as an answer ${exclusionLabels.separate}.`
      : "Counted in the numbers."
  return `${named}, picked ${picked}. ${counted}`
}
