import type { Citation } from "../answers"

/** Lowercase and strip punctuation, so spellings match regardless of format. */
export function normalise(text: string): string {
  // Punctuation becomes a space, so "Specsavers's" keeps "specsavers" as a word.
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
}

/** True when any of `names` is in `text` as whole words, ignoring case and punctuation. */
export function mentionsName(text: string, names: string[]): boolean {
  // Padding with spaces matches whole words only: "specsavers", not "specsaversplus".
  const padded = ` ${normalise(text)} `
  return names.some((name) => padded.includes(` ${normalise(name)} `))
}

/** "Named" means the brand is in the answer text (SPEC decision 5). */
export function mentionsBrand(text: string, spellings: string[]): boolean {
  return mentionsName(text, spellings)
}

/** A brand domain in the citations. Saved and shown, never counted as named. */
export function citesBrandDomain(
  citations: Pick<Citation, "domain">[],
  domains: string[],
): boolean {
  return citations.some((citation) =>
    domains.some((domain) => isOnDomain(citation.domain, domain)),
  )
}

/** True for the domain itself and any subdomain of it, such as "www.". */
export function isOnDomain(host: string, domain: string): boolean {
  const h = host.toLowerCase()
  const d = domain.toLowerCase()
  return h === d || h.endsWith(`.${d}`)
}

/** The host without "www.": "https://www.specsavers.co.uk/book" gives "specsavers.co.uk". */
export function domainOf(url: string): string {
  const parsed = URL.parse(url)
  if (!parsed) throw new Error(`Not a valid URL: ${url}`)
  return parsed.hostname.replace(/^www\./, "")
}
