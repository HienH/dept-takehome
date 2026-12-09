import type { GroundingChunk } from "@google/genai"
import { run } from "../../shared/config"
import { domainOf, type Citation } from "../../shared/domain"
import { runPool } from "../../shared/lib/pool"
import { RetriesExhausted, withRetry } from "../../shared/lib/retry"

interface Source {
  uri: string
  title: string | null
}

/** One citation per web source, in order, with each redirect link resolved. */
export async function resolveCitations(
  chunks: GroundingChunk[],
): Promise<Citation[]> {
  const sources = chunks.flatMap((chunk) =>
    chunk.web?.uri
      ? [{ uri: chunk.web.uri, title: chunk.web.title ?? null }]
      : [],
  )
  const citations: Citation[] = []
  await runPool(
    [...sources.entries()],
    run.concurrency,
    async ([i, source]) => {
      citations[i] = await resolveCitation(source)
    },
  )
  return citations
}

async function resolveCitation({ uri, title }: Source): Promise<Citation> {
  try {
    const url = await withRetry(() => followRedirect(uri))
    return { url, domain: domainOf(url), title, resolved: true }
  } catch (error) {
    if (!(error instanceof RetriesExhausted)) throw error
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
    signal: AbortSignal.timeout(run.redirectTimeoutMs),
  })
  await response.body?.cancel()
  const location = response.headers.get("location")
  if (response.status < 300 || response.status >= 400 || !location) {
    throw new Error(`Grounding link did not redirect (HTTP ${response.status})`)
  }
  return new URL(location, uri).href
}
