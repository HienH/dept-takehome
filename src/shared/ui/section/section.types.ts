import type { ReactNode } from "react"

export interface SectionProps {
  /** The anchor id; the heading gets `<id>-heading`. */
  id: string
  title: string
  children: ReactNode
}
