import {
  KeywordsFileSchema,
  findBusinessNames,
  namesToKeepOut,
  type AuditConfig,
  type CityRef,
  type FxRateSource,
  type KeywordMetric,
  type KeywordsFile,
  type KeywordVolumeSource,
  type LeftOutKeyword,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { writeJson } from "../../shared/store/json-file"
import { cityPaths } from "../../shared/store/paths"
import { toGroupResult } from "./group-result"

/** KEYWORDS and FILTER: writes `keywords.json`. The brand is never queried. */
export async function runKeywordsStage(input: {
  audit: AuditConfig
  ref: CityRef
  source: KeywordVolumeSource
  /** Which adapter the script picked, saved so the file says where volumes came from. */
  sourceKind: KeywordsFile["source"]
  fx: FxRateSource
}): Promise<KeywordsFile> {
  const { audit, ref, source, fx } = input
  const { dataForSeoLocationCode, languageCode } = audit.city

  const fetched = await withRetry(() =>
    source.fetch(allKeywords(audit), dataForSeoLocationCode, languageCode),
  )
  let fxCalls = 0
  const rate = await withRetry(() => fx.usdToGbp(), {
    onAttempt: () => fxCalls++,
  })

  const metricOf = lookup(fetched.metrics)
  const names = namesToKeepOut(audit)
  const flagged: LeftOutKeyword[] = []
  const groups = audit.keywordGroups.flatMap((group) => {
    const kept: KeywordMetric[] = []
    for (const keyword of group.keywords) {
      const matched = findBusinessNames(keyword, names)
      if (matched.length === 0) kept.push(metricOf(keyword))
      else flagged.push(leftOut(metricOf(keyword), namesBusiness(matched)))
    }
    return kept.length === 0 ? [] : [toGroupResult(group, kept, rate)]
  })

  const file: KeywordsFile = {
    source: input.sourceKind,
    fetchedAt: new Date().toISOString(),
    locationCode: dataForSeoLocationCode,
    fx: rate,
    groups,
    leftOut: [
      ...audit.leftOutKeywords.map((k) =>
        leftOut(metricOf(k.keyword), k.reason),
      ),
      ...flagged,
    ],
    usage: { dataForSeoUsd: fetched.costUsd, fxCalls },
  }
  writeJson(cityPaths(ref).keywords, KeywordsFileSchema, file)
  return file
}

/** The reason saved for a keyword that contains a business name. */
function namesBusiness(matched: string[]): string {
  return `contains a business name: ${matched.join(", ")}`
}

/** Group keywords and left-out keywords, so the report shows both volumes. */
function allKeywords(audit: AuditConfig): string[] {
  const keywords = [
    ...audit.keywordGroups.flatMap((g) => g.keywords),
    ...audit.leftOutKeywords.map((k) => k.keyword),
  ]
  return [...new Set(keywords)]
}

function lookup(metrics: KeywordMetric[]): (keyword: string) => KeywordMetric {
  const byKeyword = new Map(metrics.map((m) => [m.keyword, m]))
  return (keyword) => {
    const metric = byKeyword.get(keyword)
    if (!metric) throw new Error(`No metric returned for "${keyword}"`)
    return metric
  }
}

function leftOut(metric: KeywordMetric, reason: string): LeftOutKeyword {
  return { keyword: metric.keyword, volume: metric.volume, reason }
}
