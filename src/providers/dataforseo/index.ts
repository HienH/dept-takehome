import type { KeywordVolumeSource } from "../../shared/domain"

/** Google Ads search volume, live endpoint. One paid call per fetch. */
export function createDataForSeoLive(_creds: {
  login: string
  password: string
}): KeywordVolumeSource {
  throw new Error("not implemented")
}

/** Replays a saved live response, such as data/keyword-check/london-2026-12-09.json. */
export function createDataForSeoSaved(_filePath: string): KeywordVolumeSource {
  throw new Error("not implemented")
}
