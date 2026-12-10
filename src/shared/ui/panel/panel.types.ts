import type { ReactNode } from "react"

export interface PanelProps {
  /** "brand" is kept for the one headline finding; everything else is "plain". */
  variant?: "plain" | "brand"
  children: ReactNode
}
