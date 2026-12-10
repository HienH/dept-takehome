import type { HomeBlock } from "@/entities/question-set"

export interface SetBlockProps {
  block: HomeBlock
  /** The local audit tool: the set's questions, runs in progress. */
  local: boolean
}
