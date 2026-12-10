import type { ReactNode } from "react"

export interface GroupCardProps {
  /** The group's name: "Book eye test". */
  title: string
  /** The group's searches, listed behind a click. */
  searches: string[]
  /** The group's volume and role, as one line; "" when neither applies. */
  facts: string
  /** Must win, at the end of the line: a tick box, or text on an approved set. */
  mustWin: ReactNode
  /** The group's question: a box, or text on an approved set. */
  children: ReactNode
}
