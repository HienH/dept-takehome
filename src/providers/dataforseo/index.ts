import { readFile } from "node:fs/promises"
import { basename } from "node:path"
import type { KeywordVolumeSource } from "../../shared/domain"
import { parseResponse, statusMessageOf, toKeywordMetrics } from "./response"

const ENDPOINT =
  "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live"

/** Google Ads search volume, live endpoint. One paid call per fetch. */
export function createDataForSeoLive(creds: {
  login: string
  password: string
}): KeywordVolumeSource {
  const auth = Buffer.from(`${creds.login}:${creds.password}`).toString(
    "base64",
  )
  return {
    kind: "live",
    async fetch(keywords, locationCode, languageCode) {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          {
            location_code: locationCode,
            language_code: languageCode,
            keywords,
          },
        ]),
      })
      if (!res.ok) {
        // A non-JSON error body falls back to the HTTP status text.
        const body: unknown = await res.json().catch(() => null)
        throw new Error(
          `DataForSEO: HTTP ${res.status} ${statusMessageOf(body) ?? res.statusText}`,
        )
      }
      const raw: unknown = await res.json()
      const response = parseResponse(raw)
      return {
        metrics: toKeywordMetrics(response, keywords),
        costUsd: response.cost,
        fetchedAt: new Date().toISOString(),
        raw,
      }
    },
  }
}

/**
 * Replays a saved live response, such as data/keyword-check/london-2026-12-09.json.
 * No paid call, so the cost is 0. Refuses a request the saved one did not make,
 * so a keyword it never asked about cannot pass as "no data".
 */
export function createDataForSeoSaved(filePath: string): KeywordVolumeSource {
  return {
    kind: "saved",
    async fetch(keywords, locationCode, languageCode) {
      const raw: unknown = JSON.parse(await readFile(filePath, "utf8"))
      const response = parseResponse(raw)
      const saved = response.tasks[0].data
      if (
        saved.location_code !== locationCode ||
        saved.language_code !== languageCode
      ) {
        throw new Error(
          `${filePath} is for location ${saved.location_code} (${saved.language_code}), ` +
            `not ${locationCode} (${languageCode})`,
        )
      }
      const notAsked = keywords.filter((k) => !saved.keywords.includes(k))
      if (notAsked.length > 0) {
        throw new Error(`${filePath} did not ask for: ${notAsked.join(", ")}`)
      }
      return {
        metrics: toKeywordMetrics(response, keywords),
        costUsd: 0,
        fetchedAt: savedOn(filePath),
        raw,
      }
    },
  }
}

/**
 * The response holds no fetch time, so the date comes from the file name
 * (london-2026-12-09.json), at midnight UTC. A replay then always writes the
 * same keywords.json.
 */
function savedOn(filePath: string): string {
  const date = /\d{4}-\d{2}-\d{2}/.exec(basename(filePath))?.[0]
  if (!date) {
    throw new Error(`${filePath} needs its fetch date in the file name`)
  }
  return `${date}T00:00:00Z`
}
