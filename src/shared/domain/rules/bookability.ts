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
  const found = text.match(/https?:\/\/[^\s<>[\]"']+/g) ?? []
  return found.map(trimUrlEnd)
}

/**
 * Drops what text puts right after a URL: sentence punctuation, Markdown bold
 * or code marks, and the ")" closing a Markdown link. A ")" that closes a "("
 * inside the URL stays, so "?x=(1)" is kept whole.
 */
function trimUrlEnd(url: string): string {
  const count = (char: string) => url.split(char).length - 1
  while (
    /[.,;:!?*`]$/.test(url) ||
    (url.endsWith(")") && count(")") > count("("))
  ) {
    url = url.slice(0, -1)
  }
  return url
}
