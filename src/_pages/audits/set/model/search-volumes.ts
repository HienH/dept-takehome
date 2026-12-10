import {
  hasWeightedVolume,
  WEIGHTED_MIN_VOLUME,
  sumVolume,
  type KeywordMetric,
  type SetGroup,
} from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"

/** One of a group's searches and its monthly volume, as the page shows it. */
export interface SearchVolume {
  search: string
  /** "880 a month", "no data", or null when the suggestions never had it. */
  volume: string | null
}

/** A group's searches, biggest first, with the volumes the suggestions gave. */
export function searchVolumes(
  group: SetGroup,
  suggestions: KeywordMetric[],
): SearchVolume[] {
  const volumes = new Map(suggestions.map((s) => [s.keyword, s.volume]))
  return group.searches
    .map((search) => ({ search, raw: volumes.get(search) }))
    .sort((a, b) => (b.raw ?? 0) - (a.raw ?? 0))
    .map(({ search, raw }) => ({
      search,
      volume:
        raw === undefined
          ? null
          : raw === null
            ? "no data"
            : `${formatWhole(raw)} a month`,
    }))
}

/**
 * What "Ready to book" does to the score for this group: weighted by its
 * monthly searches, or counted unweighted below the weighting minimum.
 */
export function readyWeightNote(
  group: SetGroup,
  suggestions: KeywordMetric[],
): string {
  const volumes = new Map(suggestions.map((s) => [s.keyword, s.volume]))
  const monthly = sumVolume(
    group.searches.map((search) => volumes.get(search) ?? null),
  )
  return hasWeightedVolume(monthly)
    ? `In the score, weighted by ${formatWhole(monthly ?? 0)} searches a month.`
    : `Counted, but not in the weighted score: fewer than ${WEIGHTED_MIN_VOLUME} searches a month.`
}
