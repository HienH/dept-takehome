import type { ReactNode } from "react"

export interface DisclosureProps {
  /** The always-visible row that opens it. */
  summary: ReactNode
  children: ReactNode
  className?: string
}
