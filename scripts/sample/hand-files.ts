import type {
  AnswerKeyFile,
  AppCheckFile,
  HandChecksFile,
} from "../../src/shared/domain"
import { businesses } from "./brand"

/*
 * The files an operator fills in by hand, filled in for the sample.
 */

/** Settles the one answer where code and the labeller disagree ("Clearsite"). */
export const sampleHandChecks: HandChecksFile = [
  { answerId: "contact-lens-check--gemini--run2", brandNamed: true },
]

/**
 * Six answers labelled by hand. The emergency answer is read as a pick of
 * Meridian Optical, where the labeller saw none, so the eval is not perfect.
 */
export const sampleAnswerKey: AnswerKeyFile = [
  {
    answerId: "book-eye-test--chatgpt--run1",
    brandNamed: true,
    pick: businesses.clearsight.name,
    bookability: 2,
  },
  {
    answerId: "book-eye-test--gemini--run1",
    brandNamed: true,
    pick: businesses.northlight.name,
    bookability: 1,
  },
  {
    answerId: "eye-test-near-me--chatgpt--run2",
    brandNamed: true,
    pick: businesses.northlight.name,
    bookability: 0,
  },
  {
    answerId: "free-eye-test--gemini--run1",
    brandNamed: false,
    pick: businesses.northlight.name,
    bookability: "n/a",
  },
  {
    answerId: "contact-lens-check--gemini--run2",
    brandNamed: true,
    pick: businesses.harbour.name,
    bookability: 2,
  },
  {
    answerId: "emergency-eye-test--chatgpt--run1",
    brandNamed: false,
    pick: businesses.meridian.name,
    bookability: "n/a",
  },
]

/** Levels 3 and 4, as if checked by hand in the apps. No recording exists. */
export function sampleAppCheck(date: string): AppCheckFile {
  return [
    {
      app: "ChatGPT",
      level3: "fail",
      level4: "fail",
      date,
      recordingUrl: "https://example.com/sample-recording-not-real/chatgpt",
    },
    {
      app: "Gemini",
      level3: "pass",
      level4: "fail",
      date,
      recordingUrl: "https://example.com/sample-recording-not-real/gemini",
    },
  ]
}
