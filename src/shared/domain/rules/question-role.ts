import type { Question, QuestionRole } from "../questions"

export function roleFor(
  _volume: number | null,
  _source: Question["source"],
  _separate: boolean,
): QuestionRole {
  throw new Error("not implemented")
}

/** 10 is the lowest volume Google reports: too small to measure. */
export function isLowConfidence(_volume: number | null): boolean {
  throw new Error("not implemented")
}
