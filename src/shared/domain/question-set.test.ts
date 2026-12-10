import { describe, expect, it } from "vitest"
import type { BrandSettings, City } from "./audit"
import { cityFromLocation, type DataForSeoLocation } from "./locations"
import {
  auditForCity,
  draftSetName,
  renderQuestionText,
  setName,
  type QuestionSetFile,
  type SetGroup,
} from "./question-set"
import { auditSlugOf, slugify } from "./slug"

const brand: BrandSettings = {
  brand: "Specsavers",
  brandSpellings: ["specsavers"],
  brandDomains: ["specsavers.co.uk"],
  bookingUrlPatterns: ["specsavers.co.uk/book"],
  knownBusinessNames: ["boots"],
  service: "eye test",
}

const london: City = {
  name: "London",
  country: "GB",
  region: "London",
  timezone: "Europe/London",
  dataForSeoLocationCode: 1006886,
  languageCode: "en",
}

function group(fields: Partial<SetGroup> & Pick<SetGroup, "id">): SetGroup {
  return {
    label: fields.id,
    searches: [fields.id],
    role: "ready",
    leaveOutReason: null,
    mustWin: false,
    mustWinWhy: null,
    flaggedNames: [],
    ...fields,
  }
}

function set(groups: SetGroup[]): QuestionSetFile {
  return {
    id: "2026-12-10",
    status: "groups-confirmed",
    createdAt: "2026-12-10T10:00:00+00:00",
    firstCity: "london",
    basedOn: null,
    suggestions: [],
    groups,
    questions: [],
    approval: null,
    usage: { dataForSeoUsd: 0, helper: null },
  }
}

describe("slugify", () => {
  it("lowercases and joins words with hyphens", () => {
    expect(slugify("Eye Test")).toBe("eye-test")
  })

  it("drops punctuation and trims hyphens at the ends", () => {
    expect(slugify("  St. Albans! ")).toBe("st-albans")
  })
})

describe("auditSlugOf", () => {
  it("joins the brand and service", () => {
    expect(auditSlugOf(brand)).toBe("specsavers-eye-test")
  })
})

describe("setName", () => {
  it("names a set by its UK approval date", () => {
    expect(setName("2026-12-12T10:00:00+00:00")).toBe(
      "Questions approved 12 Dec 2026",
    )
  })

  it("uses the UK date, not the date in the offset given", () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in British Summer Time.
    expect(setName("2026-06-30T23:30:00+00:00")).toBe(
      "Questions approved 1 Jul 2026",
    )
  })
})

describe("draftSetName", () => {
  it("names a draft by its UK start date", () => {
    expect(draftSetName("2026-12-10T09:00:00+00:00")).toBe(
      "Draft question set, started 10 Dec 2026",
    )
  })
})

describe("renderQuestionText", () => {
  it("puts the city in place of every {city}", () => {
    expect(
      renderQuestionText(
        "Where can I book an eye test in {city}? Somewhere central {city}.",
        "Leeds",
      ),
    ).toBe("Where can I book an eye test in Leeds? Somewhere central Leeds.")
  })
})

describe("auditForCity", () => {
  const groups = [
    group({ id: "free-eye-test", mustWin: true, mustWinWhy: "NHS tests" }),
    group({ id: "opticians-near-me", role: "wider" }),
    group({
      id: "price",
      searches: ["nhs eye test", "eye test cost"],
      role: "leave-out",
      leaveOutReason: "price research",
    }),
  ]

  it("asks ready groups, carrying must win", () => {
    const audit = auditForCity(brand, london, set(groups))
    expect(audit.keywordGroups[0]).toEqual({
      id: "free-eye-test",
      label: "free-eye-test",
      keywords: ["free-eye-test"],
      mustWin: true,
    })
  })

  it("asks wider groups as separate", () => {
    const audit = auditForCity(brand, london, set(groups))
    expect(audit.keywordGroups[1]).toMatchObject({
      id: "opticians-near-me",
      role: "separate",
    })
    expect(audit.keywordGroups).toHaveLength(2)
  })

  it("lists every left-out search with its group's reason", () => {
    const audit = auditForCity(brand, london, set(groups))
    expect(audit.leftOutKeywords).toEqual([
      { keyword: "nhs eye test", reason: "price research" },
      { keyword: "eye test cost", reason: "price research" },
    ])
  })

  it("keeps the brand settings and the city", () => {
    const audit = auditForCity(brand, london, set(groups))
    expect(audit).toMatchObject({ ...brand, city: london })
  })

  it("refuses a left-out group with no reason", () => {
    const noReason = group({ id: "x", role: "leave-out" })
    expect(() => auditForCity(brand, london, set([noReason]))).toThrow(
      'Left-out group "x" has no reason',
    )
  })
})

describe("cityFromLocation", () => {
  const defaults = {
    country: "GB",
    languageCode: "en",
    timezone: "Europe/London",
  }
  const leeds: DataForSeoLocation = {
    locationCode: 1006876,
    name: "Leeds,England,United Kingdom",
    parentCode: 20339,
    countryIso: "GB",
    type: "City",
  }
  const england: DataForSeoLocation = {
    locationCode: 20339,
    name: "England,United Kingdom",
    parentCode: 2826,
    countryIso: "GB",
    type: "Region",
  }

  it("takes the region from the parent location", () => {
    expect(cityFromLocation(leeds, england, defaults)).toEqual({
      name: "Leeds",
      country: "GB",
      region: "England",
      timezone: "Europe/London",
      dataForSeoLocationCode: 1006876,
      languageCode: "en",
    })
  })

  it("uses the city name as the region when there is no parent", () => {
    expect(cityFromLocation(leeds, null, defaults).region).toBe("Leeds")
  })
})
