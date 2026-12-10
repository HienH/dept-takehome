import type { ReportAnswer } from "@/entities/report"
import type { PlanFile } from "@/shared/domain"

export interface PlanProps {
  /** Null until the plan stage has run. */
  plan: PlanFile | null
  /** To name and link each fix's evidence. */
  answers: ReportAnswer[]
  /** The page the answers are on: the questions tab. */
  answersPage: string
}
