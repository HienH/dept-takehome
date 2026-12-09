import type { ReportAnswer } from "@/entities/report"

export interface AnswerLinksProps {
  answers: ReportAnswer[]
}

export interface RunLinksProps {
  /** Runs of one question; the question is named by the caller. */
  answers: ReportAnswer[]
}
