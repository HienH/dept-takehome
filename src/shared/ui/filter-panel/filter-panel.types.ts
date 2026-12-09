import type { ReactNode } from "react"

export interface FilterPanelProps {
  title: string
  /** Announced politely as it changes, such as "Showing 3 of 36 answers". */
  status: string
  onClear: () => void
  /** The filter fields, usually `SelectField`s. */
  children: ReactNode
}
