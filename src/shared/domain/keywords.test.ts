import { describe, expect, it } from "vitest"
import {
  savedCheckCovers,
  searchVolume,
  sumVolume,
  type KeywordMetric,
  type KeywordsFile,
  type SavedKeywordCheck,
} from "./keywords"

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

describe("sumVolume", () => {
  it("adds the known volumes and skips no data", () => {
    expect(sumVolume([880, null, 50])).toBe(930)
  })

  it("is no data when no volume is known", () => {
    expect(sumVolume([null, null])).toBeNull()
  })
})

describe("searchVolume", () => {
  function metric(keyword: string, volume: number | null): KeywordMetric {
    return { keyword, volume, cpcUsd: null, competition: null }
  }

  const file: KeywordsFile = {
    source: "saved",
    fetchedAt: "2026-12-09T00:00:00Z",
    locationCode: 1006886,
    fx: { usdToGbp: 0.8, date: "2026-12-09", source: "test" },
    groups: [
      {
        id: "book",
        label: "book eye test",
        keywords: [metric("book eye test", 880), metric("eye test today", 20)],
        volume: 900,
        cpcUsd: null,
        cpcGbp: null,
        lowConfidence: false,
      },
    ],
    leftOut: [
      { keyword: "eye test cost", volume: 590, reason: "price research" },
      { keyword: "eye test saturday", volume: null, reason: "no data" },
    ],
    usage: { dataForSeoUsd: 0, fxCalls: 0 },
  }

  it("sums the searches' volumes, wherever the file grouped them", () => {
    expect(searchVolume(["book eye test", "eye test cost"], file)).toBe(1470)
  })

  it("is null when the file misses one of the searches", () => {
    expect(searchVolume(["book eye test", "free eye test"], file)).toBeNull()
  })

  it("is null when none of the searches has data", () => {
    expect(searchVolume(["eye test saturday"], file)).toBeNull()
  })
})
