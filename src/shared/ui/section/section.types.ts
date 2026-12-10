import type { ReactNode } from "react"

export interface SectionProps {
  /** The anchor id; the heading gets `<id>-heading`. */
  id: string
  title: string
  /** 2 when the section stands on its own, 3 (the default) inside a part. */
  level?: 2 | 3
  children: ReactNode
}
