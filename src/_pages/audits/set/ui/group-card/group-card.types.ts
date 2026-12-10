import type { ReactNode } from "react"
import type { SearchVolume } from "../../model/search-volumes"

export interface GroupCardProps {
  /** The group's name: "Book eye test". */
  title: string
  /** "930 a month in London · wider demand", or "". */
  facts: string
  /** The group's searches, shown in a closed dropdown. */
  searches: SearchVolume[]
  /** Must win, beside the question: a tick box, or text on an approved set. */
  mustWin: ReactNode
  /** The group's question: a box, or text on an approved set. */
  children: ReactNode
}
