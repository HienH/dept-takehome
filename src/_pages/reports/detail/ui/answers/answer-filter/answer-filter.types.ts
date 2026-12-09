import type { ReactNode } from "react"
import type { EngineId } from "@/shared/domain"

/** Whether the brand was named, or the answer is left out of the numbers. */
export type NamedState = "named" | "notNamed" | "notCounted"

/** One answer: the values it filters on and its server-rendered card. */
export interface AnswerEntry {
  answerId: string
  questionId: string
  engine: EngineId
  named: NamedState
  card: ReactNode
}

export interface AnswerFilterProps {
  brand: string
  questions: { id: string; text: string }[]
  engines: { id: EngineId; name: string }[]
  entries: AnswerEntry[]
}
