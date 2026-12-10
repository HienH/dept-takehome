import type { ReactNode } from "react"

export interface FilterPanelProps {
  title: string
  /** Announced politely as it changes, such as "Showing 3 of 36 answers". */
  status: string
  onClear: () => void
  /** Hide the fields behind a button that opens them, for a long page. */
  collapsible?: boolean
  /** The filter fields, usually `SelectField`s. */
  children: ReactNode
}
