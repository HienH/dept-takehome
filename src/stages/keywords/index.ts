import type {
  AuditConfig,
  AuditRef,
  FxRateSource,
  KeywordsFile,
  KeywordVolumeSource,
} from "../../shared/domain"

/** KEYWORDS and FILTER: writes `keywords.json`. */
export function runKeywordsStage(_input: {
  audit: AuditConfig
  ref: AuditRef
  source: KeywordVolumeSource
  fx: FxRateSource
}): Promise<KeywordsFile> {
  throw new Error("not implemented")
}
