import type { ReactNode } from "react"

export interface FactsProps {
  /** Each term once; the term is also the React key. */
  items: { term: string; detail: ReactNode }[]
}
