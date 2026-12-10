import type { ReactNode } from "react"

export interface VisuallyHiddenProps {
  /** "status" makes it a polite live region: changes are read out. */
  role?: "status"
  children: ReactNode
}
