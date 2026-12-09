import type { ReportTurn } from "@/entities/report"
import type { FailedTurnFile, TurnNumber } from "@/shared/domain"

export interface AnswerTurnProps {
  turn: TurnNumber
  /** Null when the turn was not collected. */
  saved: ReportTurn | null
  /** Failed attempts for this turn, oldest first. */
  failures: FailedTurnFile[]
}
