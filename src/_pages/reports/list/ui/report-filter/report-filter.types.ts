import type { ReactNode } from "react"
import type { AuditNames } from "@/shared/domain"

/** One saved report: the names it filters on and its server-rendered card. */
export interface ReportEntry {
  key: string
  audit: AuditNames
  card: ReactNode
}

export interface ReportFilterProps {
  entries: ReportEntry[]
}
