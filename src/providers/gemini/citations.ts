import type { GroundingChunk } from "@google/genai"
import type { Citation } from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"

/** A redirect answers fast; a hung request should not hold up the turn. */
const redirectTimeoutMs = 15_000

/** One citation per web source, with each grounding redirect link resolved. */
export function resolveCitations(
  chunks: GroundingChunk[],
): Promise<Citation[]> {
  const sources = chunks.flatMap((chunk) =>
    chunk.web?.uri
      ? [{ uri: chunk.web.uri, title: chunk.web.title ?? null }]
      : [],
  )
  return Promise.all(
    sources.map(({ uri, title }) => resolveCitation(uri, title)),
  )
}

async function resolveCitation(
  uri: string,
  title: string | null,
): Promise<Citation> {
  try {
    const url = await withRetry(() => followRedirect(uri))
    return { url, domain: new URL(url).hostname, title, resolved: true }
  } catch {
    // SPEC decision 11: keep the raw link, take the domain from the chunk
    // title (Gemini sets it to the source's domain) and mark it unresolved.
    return { url: uri, domain: title ?? "", title, resolved: false }
  }
}

/**
 * The grounding link answers with a redirect whose Location is the cited page.
 * Only that one hop is read, so the cited site itself is never fetched.
 */
async function followRedirect(uri: string): Promise<string> {
  const response = await fetch(uri, {
    redirect: "manual",
    signal: AbortSignal.timeout(redirectTimeoutMs),
  })
  await response.body?.cancel()
  const location = response.headers.get("location")
  if (response.status < 300 || response.status >= 400 || !location) {
    throw new Error(`Grounding link did not redirect (HTTP ${response.status})`)
  }
  return new URL(location, uri).href
}
