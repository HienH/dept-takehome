import type { AuditConfig } from "../../domain"
import { specsaversEyeTest } from "./specsavers-eye-test"

const notReadyToBook = "price or eligibility research, not ready to book"
const lowBookingIntent = "low booking intent"

/** The demo audit. Groups, roles and left-out keywords as in SPEC (9 Dec 2026). */
export const specsaversEyeTestLondon = {
  ...specsaversEyeTest,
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
