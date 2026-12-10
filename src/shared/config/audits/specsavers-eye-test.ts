import type { BrandSettings } from "../../domain"

/**
 * UNVERIFIED. specsavers.co.uk refused automated fetches (HTTP 403) when
 * checked on 2026-12-09, so this pattern comes from a web search result
 * (https://www.specsavers.co.uk/book-an-eye-test, "Book your eye test"), not
 * from the live site. Check a real booking link by hand before trusting
 * bookability 2. A pattern is matched against the URL host and path, without
 * "www.", so this one also covers any deeper "/book..." path.
 */
const unverifiedBookingUrlPatterns = ["specsavers.co.uk/book"]

/** The one brand step 4 audits, and its service. Set once. */
export const specsaversEyeTest = {
  brand: "Specsavers",
  brandSpellings: ["specsavers", "spec savers"],
  brandDomains: ["specsavers.co.uk"],
  bookingUrlPatterns: unverifiedBookingUrlPatterns,
  // Major UK optician chains, for the keyword and question filter.
  knownBusinessNames: [
    "boots",
    "vision express",
    "optical express",
    "leightons",
    "scrivens",
    "asda",
    "tesco",
    "costco",
    "david clulow",
    "black and lizars",
  ],
  service: "eye test",
} satisfies BrandSettings
