import type { ReactNode } from "react"
import type { QuestionSetRef } from "@/shared/domain"

/** One saved report: the set it filters on and its server-rendered card. */
export interface ReportEntry {
  key: string
  /** Null for a run from before question sets. */
  questionSet: Pick<QuestionSetRef, "id" | "name"> | null
  card: ReactNode
}

export interface ReportFilterProps {
  /** Newest first. */
  entries: ReportEntry[]
}
