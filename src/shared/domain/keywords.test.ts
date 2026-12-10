import { describe, expect, it } from "vitest"
import { savedCheckCovers, type SavedKeywordCheck } from "./keywords"

const check: SavedKeywordCheck = {
  tasks: [
    {
      data: {
        location_code: 1006886,
        language_code: "en",
        keywords: ["book eye test", "free eye test"],
      },
    },
  ],
}

describe("savedCheckCovers", () => {
  it("covers a request for its location, language and keywords", () => {
    expect(savedCheckCovers(check, 1006886, "en", ["free eye test"])).toBe(true)
  })

  it("does not cover a keyword it never asked for", () => {
    expect(
      savedCheckCovers(check, 1006886, "en", [
        "free eye test",
        "eye test cost",
      ]),
    ).toBe(false)
  })

  it("does not cover another location or language", () => {
    expect(savedCheckCovers(check, 1007850, "en", ["free eye test"])).toBe(
      false,
    )
    expect(savedCheckCovers(check, 1006886, "cy", ["free eye test"])).toBe(
      false,
    )
  })
})
