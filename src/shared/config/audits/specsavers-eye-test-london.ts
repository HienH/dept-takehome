import type { AuditConfig } from "../../domain"

const notReadyToBook = "price or eligibility research, not ready to book"
const lowBookingIntent = "low booking intent"

/**
 * UNVERIFIED. specsavers.co.uk refused automated fetches (HTTP 403) when
 * checked on 2026-12-09, so this pattern comes from a web search result
 * (https://www.specsavers.co.uk/book-an-eye-test, "Book your eye test"), not
 * from the live site. Check a real booking link by hand before trusting
 * bookability 2. A pattern is matched against the URL host and path, without
 * "www.", so this one also covers any deeper "/book..." path.
 */
const unverifiedBookingUrlPatterns = ["specsavers.co.uk/book"]

/** The demo audit. Groups, roles and left-out keywords as in SPEC (9 Dec 2026). */
export const specsaversEyeTestLondon = {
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
  city: {
    name: "London",
    country: "GB",
    region: "London",
    timezone: "Europe/London",
    dataForSeoLocationCode: 1006886,
    languageCode: "en",
  },
  keywordGroups: [
    {
      id: "book-eye-test",
      label: "book eye test",
      keywords: ["book eye test", "eye test appointment"],
    },
    {
      id: "eye-test-near-me",
      label: "eye test near me",
      keywords: ["eye test near me"],
    },
    {
      id: "free-eye-test",
      label: "free eye test",
      keywords: ["free eye test"],
      mustWin: true,
    },
    {
      id: "childrens-eye-test",
      label: "childrens eye test",
      keywords: ["childrens eye test"],
    },
    {
      id: "contact-lens-check",
      label: "contact lens check",
      keywords: ["contact lens check"],
    },
    {
      id: "eye-test-today",
      label: "eye test today",
      keywords: ["eye test today", "same day eye test"],
    },
    {
      id: "eye-test-sunday",
      label: "eye test sunday",
      keywords: ["eye test sunday"],
    },
    {
      id: "emergency-eye-test",
      label: "emergency eye test",
      keywords: ["emergency eye test"],
    },
    {
      id: "opticians-near-me",
      label: "opticians near me",
      keywords: ["opticians near me"],
      role: "separate",
    },
  ],
  leftOutKeywords: [
    { keyword: "nhs eye test", reason: notReadyToBook },
    { keyword: "eye test cost", reason: notReadyToBook },
    { keyword: "walk in eye test", reason: lowBookingIntent },
    { keyword: "urgent optician appointment", reason: lowBookingIntent },
    { keyword: "opticians open now", reason: lowBookingIntent },
    { keyword: "late night opticians", reason: lowBookingIntent },
    { keyword: "broken glasses repair", reason: lowBookingIntent },
    { keyword: "eye test for headaches", reason: lowBookingIntent },
    { keyword: "eye test saturday", reason: "no data" },
  ],
} satisfies AuditConfig
