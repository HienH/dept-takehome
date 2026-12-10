import type { ReactNode } from "react"
import type { SelectOption } from "@/shared/ui/select-field"

/** One saved report: the set option it filters on and its server-rendered card. */
export interface ReportEntry {
  key: string
  /**
   * Its question set as a filter option: the value names the audit and the
   * set id, since a set id is unique only inside one audit. Null for a run
   * from before question sets.
   */
  questionSet: SelectOption | null
  card: ReactNode
}

export interface ReportFilterProps {
  /** Newest first. */
  entries: ReportEntry[]
}
