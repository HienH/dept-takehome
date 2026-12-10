import type { ReactNode } from "react"

export interface PartProps {
  /** The anchor id; the heading gets `<id>-heading`. */
  id: string
  title: string
  summary: string
  children: ReactNode
}
