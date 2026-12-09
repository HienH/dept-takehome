import {
  isLowConfidence,
  type FxRate,
  type KeywordGroup,
  type KeywordGroupResult,
  type KeywordMetric,
} from "../../shared/domain"

/** One keyword group's volume and CPC, from its keywords' metrics. */
export function toGroupResult(
  group: KeywordGroup,
  keywords: KeywordMetric[],
  fx: FxRate,
): KeywordGroupResult {
  const volume = sumVolume(keywords)
  // No data is not 0, so a sum that skipped a keyword is not fully measured.
  const someNoData = keywords.some((k) => k.volume === null)
  const cpcUsd = weightedCpc(keywords)
  return {
    id: group.id,
    label: group.label,
    keywords,
    volume,
    cpcUsd: cpcUsd === null ? null : roundMoney(cpcUsd),
    cpcGbp: cpcUsd === null ? null : roundMoney(cpcUsd * fx.usdToGbp),
    lowConfidence: isLowConfidence(volume) || someNoData,
  }
}

/** The sum of the known volumes; null ("no data") only when none is known. */
function sumVolume(keywords: KeywordMetric[]): number | null {
  const known = keywords.flatMap((k) => (k.volume === null ? [] : [k.volume]))
  return known.length === 0 ? null : known.reduce((a, b) => a + b, 0)
}

/** CPC averaged by volume over keywords that have both; null when none does. */
function weightedCpc(keywords: KeywordMetric[]): number | null {
  let weight = 0
  let total = 0
  for (const { volume, cpcUsd } of keywords) {
    if (volume === null || cpcUsd === null) continue
    weight += volume
    total += volume * cpcUsd
  }
  return weight === 0 ? null : total / weight
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}
