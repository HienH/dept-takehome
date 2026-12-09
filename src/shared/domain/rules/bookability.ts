import type { Bookability } from "../labels"
import { isOnDomain } from "./brand-match"

/**
 * SPEC decision 9: 2 = a URL matches a booking pattern, 1 = a brand domain
 * URL that is not a booking page, 0 = no brand link (phone only included).
 * A booking pattern matches the start of the URL's host and path, without
 * "www.". URLs that do not parse are ignored.
 */
export function scoreBookabilityFromUrls(input: {
  urls: string[]
  brandDomains: string[]
  bookingUrlPatterns: string[]
}): Bookability {
  const urls = input.urls.flatMap((url) => URL.parse(url) ?? [])

  const isBookingPage = urls.some((url) => {
    const hostAndPath =
      `${url.hostname.replace(/^www\./, "")}${url.pathname}`.toLowerCase()
    return input.bookingUrlPatterns.some((pattern) =>
      hostAndPath.startsWith(pattern.toLowerCase()),
    )
  })
  if (isBookingPage) return 2

  const isBrandLink = urls.some((url) =>
    input.brandDomains.some((domain) => isOnDomain(url.hostname, domain)),
  )
  return isBrandLink ? 1 : 0
}

/** Every http(s) URL written in an answer's text, plain or as a Markdown link. */
export function extractUrls(text: string): string[] {
  const found = text.match(/https?:\/\/[^\s<>()[\]"']+/g) ?? []
  // A sentence can end right after a URL: drop the trailing punctuation.
  return found.map((url) => url.replace(/[.,;:!?]+$/, ""))
}
