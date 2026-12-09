import type { ReactNode } from "react"

export interface PanelProps {
  /** "navy" is kept for the one headline finding; everything else is "plain". */
  variant?: "plain" | "navy"
  children: ReactNode
}
