import type { BrandSettings } from "../../domain"

/**
 * Checked by hand on 2026-12-10: a branch's booking page is
 * https://www.specsavers.co.uk/book/surreyquays/appointment-type. A pattern
 * is matched against the URL host and path, without "www.", so this covers
 * every branch's "/book/..." page and the "/book-an-eye-test" entry page.
 */
const bookingUrlPatterns = ["specsavers.co.uk/book"]

/** The one brand step 4 audits, and its service. Set once. */
export const specsaversEyeTest = {
  brand: "Specsavers",
  brandSpellings: ["specsavers", "spec savers"],
  brandDomains: ["specsavers.co.uk"],
  bookingUrlPatterns,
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
