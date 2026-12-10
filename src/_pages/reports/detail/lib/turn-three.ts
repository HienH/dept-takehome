import type { ReportAnswer, ReportTurn } from "@/entities/report"
import type { FailedTurnFile } from "@/shared/domain"

/** The must-win follow-up (question 3) as a turn: its reply, or its failure. */
export function turnThree(whyNotNamed: ReportAnswer["whyNotNamed"]): {
  saved: ReportTurn | null
  failures: FailedTurnFile[]
} {
  if (!whyNotNamed) return { saved: null, failures: [] }
  return whyNotNamed.kind === "reply"
    ? { saved: whyNotNamed.turn, failures: [] }
    : { saved: null, failures: [whyNotNamed.failure] }
}
