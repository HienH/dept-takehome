import type { ReportAnswer } from "@/entities/report"
import type { Claim } from "@/shared/domain"

export interface GroupedClaim extends Claim {
  /** Every answer that made this claim, in report order. */
  answers: ReportAnswer[]
}

/**
 * One entry per distinct claim about the brand, so a claim repeated across
 * runs is checked once. Claims about other businesses are not the brand's to fix.
 */
export function groupBrandClaims(answers: ReportAnswer[]): GroupedClaim[] {
  const groups = new Map<string, GroupedClaim>()
  for (const answer of answers) {
    if (!answer.label?.result.ok) continue
    for (const claim of answer.label.result.turn1.claims) {
      if (!claim.aboutBrand) continue
      const key = `${claim.kind}:${claim.text}`
      const group = groups.get(key) ?? { ...claim, answers: [] }
      group.answers.push(answer)
      groups.set(key, group)
    }
  }
  return [...groups.values()]
}
