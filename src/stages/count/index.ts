import type {
  AuditConfig,
  RunRef,
  MetricsFile,
  RunManifest,
} from "../../shared/domain"

/** COUNT: writes `metrics.json` and `report.json`. No AI. */
export function runCountStage(_input: { audit: AuditConfig; ref: RunRef }): {
  metrics: MetricsFile
  manifest: RunManifest
} {
  throw new Error("not implemented")
}
