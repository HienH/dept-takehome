import type { Bookability } from "../labels"

/**
 * SPEC decision 9: 2 = a URL matches a booking pattern, 1 = a brand domain
 * URL that is not a booking page, 0 = no brand link (phone only included).
 */
export function scoreBookabilityFromUrls(_input: {
  urls: string[]
  brandDomains: string[]
  bookingUrlPatterns: string[]
}): Bookability {
  throw new Error("not implemented")
}

/** Every URL written in an answer's text. */
export function extractUrls(_text: string): string[] {
  throw new Error("not implemented")
}
