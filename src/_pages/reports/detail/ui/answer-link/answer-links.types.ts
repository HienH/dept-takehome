import type { ReportAnswer } from "@/entities/report"

export interface AnswerLinksProps {
  answers: ReportAnswer[]
  /** The page the answers are on, when it is not this one. */
  answersPage?: string
}

export interface RunLinksProps {
  /** Runs of one question; the question is named by the caller. */
  answers: ReportAnswer[]
  /** The page the answers are on, when it is not this one. */
  answersPage?: string
}
