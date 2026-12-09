import type { Question, QuestionRole } from "../questions"

/** SPEC "Question roles": 50 searches a month or more is weighted. */
const WEIGHTED_MIN_VOLUME = 50

/** The lowest volume Google reports. */
const LOWEST_REPORTED_VOLUME = 10

/** Separate wins, then our own questions are counted, then volume decides. */
export function roleFor(
  volume: number | null,
  source: Question["source"],
  separate: boolean,
): QuestionRole {
  if (separate) return "separate"
  if (source === "ours") return "counted"
  return volume !== null && volume >= WEIGHTED_MIN_VOLUME
    ? "weighted"
    : "counted"
}

/**
 * 10 is the lowest volume Google reports: too small to measure. "No data"
 * (null) is not low confidence; it stays visible as no data.
 */
export function isLowConfidence(volume: number | null): boolean {
  return volume !== null && volume <= LOWEST_REPORTED_VOLUME
}
