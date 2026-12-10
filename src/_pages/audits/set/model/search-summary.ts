import type { KeywordMetric, SetGroup } from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"

/**
 * "book eye test (880 a month), eye test appointment (50 a month)": a
 * group's searches, with the volumes the suggestions gave when there are any.
 */
export function searchSummary(
  group: SetGroup,
  suggestions: KeywordMetric[],
): string {
  const volumes = new Map(suggestions.map((s) => [s.keyword, s.volume]))
  return group.searches
    .map((search) => {
      if (!volumes.has(search)) return search
      const volume = volumes.get(search)
      return volume == null
        ? `${search} (no data)`
        : `${search} (${formatWhole(volume)} a month)`
    })
    .join(", ")
}
