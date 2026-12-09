import type { ReactNode } from "react"

export interface DataTableProps {
  /** Shown above the table and names its scroll area for screen readers. */
  caption: string
  /** The table's `thead` and `tbody`. */
  children: ReactNode
}
