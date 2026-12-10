import type { ReactNode } from "react"

export interface DataTableProps {
  /** Shown above the table and names its scroll area for screen readers. */
  caption: string
  /** Keeps the caption for screen readers only, when the heading above already says it. */
  hideCaption?: boolean
  /** The table's `thead` and `tbody`. */
  children: ReactNode
}
