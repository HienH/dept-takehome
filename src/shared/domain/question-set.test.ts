import { describe, expect, it } from "vitest"
import type { BrandSettings, City } from "./audit"
import { cityFromLocation, type DataForSeoLocation } from "./locations"
import type { KeywordGroupResult, KeywordsFile } from "./keywords"
import {
  approvedSetRef,
  approveSet,
  auditForCity,
  changeNote,
  cityQuestions,
  confirmGroups,
  keepAskedWithinLimit,
  copyAsDraft,
  draftSetName,
  fingerprintSet,
  isSetUnchanged,
  leftOutSearches,
  newSetId,
  renderQuestionText,
  setDate,
  setDraftQuestions,
  setName,
  setQuestionProblem,
  turnThreeNeeded,
  type QuestionSetFile,
  type SetGroup,
  type SetQuestion,
} from "./question-set"
import type { Question } from "./questions"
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

function question(
  fields: Partial<SetQuestion> & Pick<SetQuestion, "id">,
): SetQuestion {
  return {
    groupId: fields.id,
    text: `Where can I get a ${fields.id} in {city}?`,
    source: "search",
    ...fields,
  }
}

function set(
  groups: SetGroup[],
  fields: Partial<QuestionSetFile> = {},
): QuestionSetFile {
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
    ...fields,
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

describe("setDate", () => {
  it("is the UK day of a date-time", () => {
    expect(setDate("2026-06-30T23:30:00+00:00")).toBe("1 Jul 2026")
  })
})

describe("leftOutSearches", () => {
  it("lists each left-out search with its group's reason", () => {
    const groups = [
      group({ id: "asked" }),
      group({
        id: "cost",
        searches: ["eye test cost", "nhs eye test"],
        role: "leave-out",
        leaveOutReason: "price research",
      }),
      group({ id: "boots", flaggedNames: ["Boots"] }),
    ]
    expect(leftOutSearches(set(groups))).toEqual([
      { keyword: "eye test cost", reason: "price research" },
      { keyword: "nhs eye test", reason: "price research" },
      { keyword: "boots", reason: "contains a business name: Boots" },
    ])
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

  it("leaves out every search of a flagged group, naming the business", () => {
    const flagged = group({
      id: "boots-eye-test",
      searches: ["boots eye test", "boots opticians"],
      flaggedNames: ["Boots"],
    })
    const audit = auditForCity(brand, london, set([...groups, flagged]))
    expect(audit.keywordGroups.map((g) => g.id)).not.toContain("boots-eye-test")
    expect(audit.leftOutKeywords).toContainEqual({
      keyword: "boots eye test",
      reason: "contains a business name: Boots",
    })
    expect(audit.leftOutKeywords).toContainEqual({
      keyword: "boots opticians",
      reason: "contains a business name: Boots",
    })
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

describe("fingerprintSet", () => {
  const base = set([group({ id: "a" })], { questions: [question({ id: "a" })] })

  it("is the same for the same groups and questions", () => {
    expect(fingerprintSet(base)).toBe(fingerprintSet({ ...base }))
    expect(fingerprintSet(base)).toMatch(/^[0-9a-f]{64}$/)
  })

  it.each<[string, Partial<SetGroup>]>([
    ["label", { label: "other" }],
    ["searches", { searches: ["other"] }],
    ["role", { role: "wider" }],
    ["must win", { mustWin: true }],
    ["must win why", { mustWinWhy: "why" }],
  ])("changes with the group's %s", (_, change) => {
    const changed = { ...base, groups: [group({ id: "a", ...change })] }
    expect(fingerprintSet(changed)).not.toBe(fingerprintSet(base))
  })

  it.each<[string, Partial<SetQuestion>]>([
    ["text", { text: "Eye test in {city}?" }],
    ["group", { groupId: null }],
    ["source", { source: "ours" }],
  ])("changes with the question's %s", (_, change) => {
    const changed = { ...base, questions: [question({ id: "a", ...change })] }
    expect(fingerprintSet(changed)).not.toBe(fingerprintSet(base))
  })

  it("ignores the order of groups, questions and searches", () => {
    const two = set(
      [group({ id: "a", searches: ["x", "y"] }), group({ id: "b" })],
      { questions: [question({ id: "a" }), question({ id: "b" })] },
    )
    const reordered = {
      ...two,
      groups: [group({ id: "b" }), group({ id: "a", searches: ["y", "x"] })],
      questions: [question({ id: "b" }), question({ id: "a" })],
    }
    expect(fingerprintSet(reordered)).toBe(fingerprintSet(two))
  })

  it("ignores names, notes, suggestions and usage", () => {
    const changed = {
      ...base,
      groups: [
        group({ id: "a", flaggedNames: ["boots"], leaveOutReason: "x" }),
      ],
      suggestions: [
        { keyword: "x", volume: 10, cpcUsd: null, competition: null },
      ],
      usage: { dataForSeoUsd: 1, helper: null },
    }
    expect(fingerprintSet(changed)).toBe(fingerprintSet(base))
  })
})

describe("isSetUnchanged", () => {
  const approved = approveSet({
    set: set([group({ id: "a" })], { questions: [question({ id: "a" })] }),
    previous: null,
    brand,
    limits: { maxFromSearch: 10, maxOwn: 5 },
    now: "2026-12-10T10:00:00+00:00",
    operatorNote: null,
  })

  it("is true for an approved set that still matches", () => {
    expect(isSetUnchanged(approved)).toBe(true)
  })

  it("is false once the file is edited after approval", () => {
    const edited = {
      ...approved,
      questions: [question({ id: "a", text: "Eye test in {city}?" })],
    }
    expect(isSetUnchanged(edited)).toBe(false)
  })

  it("is false for a set that is not approved", () => {
    expect(isSetUnchanged({ ...approved, status: "groups-confirmed" })).toBe(
      false,
    )
  })
})

describe("approvedSetRef", () => {
  const approved = approveSet({
    set: set([group({ id: "a" })], { questions: [question({ id: "a" })] }),
    previous: null,
    brand,
    limits: { maxFromSearch: 10, maxOwn: 5 },
    now: "2026-12-10T10:00:00+00:00",
    operatorNote: null,
  })

  it("names an approved set by its id, name and fingerprint", () => {
    expect(approvedSetRef(approved)).toEqual({
      ref: {
        id: approved.id,
        name: "Questions approved 10 Dec 2026",
        fingerprint: fingerprintSet(approved),
      },
      approvedAt: "2026-12-10T10:00:00+00:00",
    })
  })

  it("refuses a set edited after approval", () => {
    const edited = {
      ...approved,
      questions: [question({ id: "a", text: "Eye test in {city}?" })],
    }
    expect(() => approvedSetRef(edited)).toThrow("changed since")
  })

  it("refuses a set that is not approved", () => {
    expect(() =>
      approvedSetRef({ ...approved, status: "groups-confirmed" }),
    ).toThrow("not approved")
  })
})

describe("changeNote", () => {
  const previous = set([group({ id: "a" }), group({ id: "b" })], {
    questions: [question({ id: "a" }), question({ id: "b" })],
  })
  const name = "10 Dec"

  it("counts reworded questions", () => {
    const next = {
      ...previous,
      questions: [
        question({ id: "a", text: "Eye test in {city}?" }),
        question({ id: "b" }),
      ],
    }
    expect(changeNote(previous, next, name)).toBe(`1 reworded since ${name}`)
  })

  it("counts added and removed questions", () => {
    const next = {
      ...previous,
      questions: [
        question({ id: "a" }),
        question({ id: "own-1", groupId: null, source: "ours" }),
        question({ id: "own-2", groupId: null, source: "ours" }),
      ],
    }
    expect(changeNote(previous, next, name)).toBe(
      `2 added, 1 removed since ${name}`,
    )
  })

  it("counts groups whose role or must win changed", () => {
    const next = {
      ...previous,
      groups: [
        group({ id: "a", role: "wider", mustWin: true }),
        group({ id: "b", mustWin: true }),
      ],
    }
    expect(changeNote(previous, next, name)).toBe(
      `1 role changed, 2 must win changed since ${name}`,
    )
  })

  it("counts questions moved to another group or source", () => {
    const next = {
      ...previous,
      questions: [
        question({ id: "a", groupId: "b" }),
        question({ id: "b", groupId: null, source: "ours" }),
      ],
    }
    expect(changeNote(previous, next, name)).toBe(`2 moved since ${name}`)
  })

  it("counts groups added and removed", () => {
    const next = {
      ...previous,
      groups: [group({ id: "a" }), group({ id: "c" }), group({ id: "d" })],
    }
    expect(changeNote(previous, next, name)).toBe(
      `2 groups added, 1 group removed since ${name}`,
    )
  })

  it.each<[string, Partial<SetGroup>]>([
    ["label", { label: "other" }],
    ["must win why", { mustWinWhy: "why" }],
    ["searches", { searches: ["a", "b"] }],
  ])("counts a group whose %s changed as edited", (_, change) => {
    const next = {
      ...previous,
      groups: [group({ id: "a", ...change }), group({ id: "b" })],
    }
    expect(changeNote(previous, next, name)).toBe(
      `1 group edited since ${name}`,
    )
  })
})

describe("setQuestionProblem", () => {
  const names = ["specsavers", "boots"]

  it("accepts a question with {city} and no business name", () => {
    expect(setQuestionProblem("Eye test in {city}?", names)).toBeNull()
  })

  it("refuses a question without {city}", () => {
    expect(setQuestionProblem("Eye test in London?", names)).toBe(
      'The question needs "{city}" where the city goes',
    )
  })

  it("refuses a question that names a business", () => {
    expect(
      setQuestionProblem("Is Boots or Specsavers best in {city}?", names),
    ).toBe("The question names a business: specsavers, boots")
  })
})

describe("keepAskedWithinLimit", () => {
  const suggestions = [
    { keyword: "big", volume: 900, cpcUsd: null, competition: null },
    { keyword: "mid", volume: 100, cpcUsd: null, competition: null },
    { keyword: "small", volume: 10, cpcUsd: null, competition: null },
  ]
  const groups = [
    group({ id: "big", searches: ["big"] }),
    group({ id: "small", searches: ["small"], mustWin: true }),
    group({ id: "mid", searches: ["mid"] }),
  ]

  it("leaves out the asked groups with the fewest searches, must win last", () => {
    const kept = keepAskedWithinLimit(groups, suggestions, 2)
    expect(kept.map((g) => [g.id, g.role])).toEqual([
      ["big", "ready"],
      ["small", "ready"],
      ["mid", "leave-out"],
    ])
    expect(kept[2]?.leaveOutReason).toContain("Over the limit of 2")
  })

  it("changes nothing within the limit", () => {
    expect(keepAskedWithinLimit(groups, suggestions, 3)).toEqual(groups)
  })
})

describe("confirmGroups", () => {
  const draft = set([group({ id: "a", searches: ["eye test", "eye exam"] })], {
    status: "draft",
  })

  it("saves the groups and moves the set to groups-confirmed", () => {
    const groups = [group({ id: "a", searches: ["eye test"], mustWin: true })]
    expect(confirmGroups(draft, groups, 10)).toMatchObject({
      status: "groups-confirmed",
      groups,
    })
  })

  it("accepts must win without a why", () => {
    const groups = [group({ id: "a", mustWin: true, mustWinWhy: null })]
    expect(confirmGroups(draft, groups, 10).groups).toEqual(groups)
  })

  it("refuses an approved set", () => {
    expect(() =>
      confirmGroups({ ...draft, status: "approved" }, draft.groups, 10),
    ).toThrow("is approved")
  })

  it("refuses a left-out group with no reason", () => {
    expect(() =>
      confirmGroups(draft, [group({ id: "a", role: "leave-out" })], 10),
    ).toThrow('Left-out group "a" has no reason')
  })

  it("refuses more kept groups than can have a question", () => {
    const groups = ["a", "b", "c"].map((id) => group({ id }))
    expect(() => confirmGroups(draft, groups, 2)).toThrow(
      "3 groups are kept, but at most 2 can have a question. Leave out 1 more.",
    )
  })
})

describe("setDraftQuestions", () => {
  const questions = [question({ id: "a" })]

  it("saves questions on a set with confirmed groups", () => {
    expect(setDraftQuestions(set([]), questions).questions).toEqual(questions)
  })

  it.each(["draft", "approved"] as const)("refuses a %s set", (status) => {
    expect(() => setDraftQuestions(set([], { status }), questions)).toThrow(
      `is ${status}`,
    )
  })
})

describe("approveSet", () => {
  const limits = { maxFromSearch: 2, maxOwn: 1 }
  const now = "2026-12-12T10:00:00+00:00"
  const ready = set(
    [
      group({ id: "a", mustWin: true }),
      group({ id: "b", role: "wider" }),
      group({ id: "c", role: "leave-out", leaveOutReason: "price" }),
    ],
    {
      questions: [
        question({ id: "a" }),
        question({ id: "b" }),
        question({ id: "own", groupId: null, source: "ours" }),
      ],
    },
  )

  function approve(
    target: QuestionSetFile,
    previous: QuestionSetFile | null = null,
  ): QuestionSetFile {
    return approveSet({
      set: target,
      previous,
      brand,
      limits,
      now,
      operatorNote: "checked",
    })
  }

  it("locks a first set with its fingerprint, name and no change note", () => {
    const approved = approve(ready)
    expect(approved.status).toBe("approved")
    expect(approved.approval).toEqual({
      fingerprint: fingerprintSet(ready),
      approvedAt: now,
      name: "Questions approved 12 Dec 2026",
      changeNote: null,
      operatorNote: "checked",
    })
  })

  it("writes a change note against the set it was copied from", () => {
    const previous = approveSet({
      set: ready,
      previous: null,
      brand,
      limits,
      now: "2026-12-10T10:00:00+00:00",
      operatorNote: null,
    })
    const copy = copyAsDraft(previous, "2026-12-12", now)
    const edited = {
      ...copy,
      questions: [
        question({ id: "a", text: "Eye test in {city} today?" }),
        ...copy.questions.slice(1),
      ],
    }
    expect(approve(edited, previous).approval?.changeNote).toBe(
      "1 reworded since 10 Dec",
    )
  })

  it("refuses a copy that changed nothing", () => {
    const previous = approveSet({
      set: ready,
      previous: null,
      brand,
      limits,
      now: "2026-12-10T10:00:00+00:00",
      operatorNote: null,
    })
    const copy = copyAsDraft(previous, "2026-12-12", now)
    expect(() => approve(copy, previous)).toThrow(
      "Nothing changed since 10 Dec; there is nothing to approve",
    )
  })

  it("refuses a copy of a set that is not approved", () => {
    const draftPrevious = { ...ready, id: "2026-12-01" }
    expect(() =>
      approve({ ...ready, basedOn: "2026-12-01" }, draftPrevious),
    ).toThrow("Set 2026-12-01 is not approved")
  })

  it.each(["draft", "approved"] as const)("refuses a %s set", (status) => {
    expect(() => approve({ ...ready, status })).toThrow(`is ${status}`)
  })

  it("refuses a previous set that is not the one it was copied from", () => {
    expect(() => approve(ready, set([], { id: "2026-12-01" }))).toThrow(
      "is based on no set, not 2026-12-01",
    )
    expect(() => approve({ ...ready, basedOn: "2026-12-01" })).toThrow(
      "is based on 2026-12-01, not no set",
    )
  })

  it("refuses an asked group without a search question", () => {
    const missing = { ...ready, questions: ready.questions.slice(1) }
    expect(() => approve(missing)).toThrow(
      'Group "a" needs exactly one question from search, not 0',
    )
  })

  it("refuses two search questions on one group", () => {
    const twice = {
      ...ready,
      questions: [...ready.questions, question({ id: "a2", groupId: "a" })],
    }
    expect(() => approve(twice)).toThrow(
      'Group "a" needs exactly one question from search, not 2',
    )
  })

  it("refuses a search question on a left-out or unknown group", () => {
    for (const groupId of ["c", "x", null]) {
      const stray = {
        ...ready,
        questions: [...ready.questions, question({ id: "q", groupId })],
      }
      expect(() => approve(stray)).toThrow(
        "Question q is not on a ready or wider group",
      )
    }
  })

  it("refuses our own question with a group", () => {
    const grouped = {
      ...ready,
      questions: [
        ...ready.questions.slice(0, 2),
        question({ id: "own", groupId: "a", source: "ours" }),
      ],
    }
    expect(() => approve(grouped)).toThrow(
      "Our own question own cannot have a group",
    )
  })

  it("refuses more search questions than the limit", () => {
    const many = {
      ...ready,
      groups: [...ready.groups, group({ id: "d" })],
      questions: [...ready.questions, question({ id: "d" })],
    }
    expect(() => approve(many)).toThrow("3 questions from search; at most 2")
  })

  it("refuses more of our own questions than the limit", () => {
    const many = {
      ...ready,
      questions: [
        ...ready.questions,
        question({ id: "own-2", groupId: null, source: "ours" }),
      ],
    }
    expect(() => approve(many)).toThrow("2 questions written by us; at most 1")
  })

  it("refuses a question that names the brand or a known business", () => {
    const named = {
      ...ready,
      questions: [
        question({ id: "a", text: "Is Boots good in {city}?" }),
        ...ready.questions.slice(1),
      ],
    }
    expect(() => approve(named)).toThrow(
      "Question a: The question names a business: boots",
    )
  })

  it("refuses a question without {city}", () => {
    const noCity = {
      ...ready,
      questions: [
        question({ id: "a", text: "Eye test in London?" }),
        ...ready.questions.slice(1),
      ],
    }
    expect(() => approve(noCity)).toThrow(
      'Question a: The question needs "{city}"',
    )
  })

  it("refuses new searches on a copied set", () => {
    const previous = approve(ready)
    const copy = copyAsDraft(previous, "2026-12-12-2", now)
    const added = {
      ...copy,
      groups: [
        group({ id: "a", searches: ["a", "new"] }),
        ...copy.groups.slice(1),
      ],
    }
    expect(() => approve(added, previous)).toThrow("cannot add searches: new")
  })
})

describe("copyAsDraft", () => {
  const original = approveSet({
    set: set([group({ id: "a" })], {
      questions: [question({ id: "a" })],
      usage: { dataForSeoUsd: 0.09, helper: null },
    }),
    previous: null,
    brand,
    limits: { maxFromSearch: 10, maxOwn: 5 },
    now: "2026-12-10T10:00:00+00:00",
    operatorNote: null,
  })

  it("copies the groups and questions at the question step", () => {
    const copy = copyAsDraft(
      original,
      "2026-12-12",
      "2026-12-12T09:00:00+00:00",
    )
    expect(copy).toEqual({
      ...original,
      id: "2026-12-12",
      status: "groups-confirmed",
      createdAt: "2026-12-12T09:00:00+00:00",
      basedOn: original.id,
      approval: null,
      usage: { dataForSeoUsd: 0, helper: null },
    })
  })

  it("refuses a set that is not approved", () => {
    expect(() =>
      copyAsDraft(set([]), "2026-12-12", "2026-12-12T09:00:00+00:00"),
    ).toThrow("is not approved")
  })
})

describe("newSetId", () => {
  it("is the UK date", () => {
    expect(newSetId("2026-12-10T10:00:00+00:00", [])).toBe("2026-12-10")
  })

  it("uses the UK date, not the date in the offset given", () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in British Summer Time.
    expect(newSetId("2026-06-30T23:30:00+00:00", [])).toBe("2026-07-01")
  })

  it("adds -2, -3 when the date is taken", () => {
    const now = "2026-12-10T10:00:00+00:00"
    expect(newSetId(now, ["2026-12-10"])).toBe("2026-12-10-2")
    expect(newSetId(now, ["2026-12-10", "2026-12-10-2"])).toBe("2026-12-10-3")
  })
})

describe("cityQuestions", () => {
  function volumes(
    id: string,
    volume: number | null,
    lowConfidence = false,
  ): KeywordGroupResult {
    return {
      id,
      label: id,
      keywords: [],
      volume,
      cpcUsd: null,
      cpcGbp: null,
      lowConfidence,
    }
  }

  function keywords(groups: KeywordGroupResult[]): KeywordsFile {
    return {
      source: "live",
      fetchedAt: "2026-12-10T10:00:00+00:00",
      locationCode: london.dataForSeoLocationCode,
      fx: { usdToGbp: 0.8, date: "2026-12-10", source: "test" },
      groups,
      leftOut: [],
      usage: { dataForSeoUsd: 0, fxCalls: 0 },
    }
  }

  const approved = set(
    [
      group({ id: "big", mustWin: true }),
      group({ id: "small" }),
      group({ id: "wide", role: "wider" }),
      group({ id: "gone" }),
    ],
    {
      status: "approved",
      questions: [
        question({ id: "big" }),
        question({ id: "small" }),
        question({ id: "wide" }),
        question({ id: "gone" }),
        question({ id: "own", groupId: null, source: "ours" }),
      ],
    },
  )
  const leeds = keywords([
    volumes("big", 900),
    volumes("small", 10, true),
    volumes("wide", 8100),
  ])

  it("renders the city and takes the city's volumes and roles", () => {
    const [big, small, wide] = cityQuestions({
      set: approved,
      keywords: leeds,
      city: london,
    })
    expect(big).toEqual<Question>({
      id: "big",
      text: "Where can I get a big in London?",
      groupId: "big",
      source: "search",
      role: "weighted",
      volume: 900,
      lowConfidence: false,
      mustWin: true,
    })
    expect(small).toMatchObject({
      role: "counted",
      volume: 10,
      lowConfidence: true,
      mustWin: false,
    })
    expect(wide).toMatchObject({ role: "separate", volume: 8100 })
  })

  it("counts our own questions, with no volume", () => {
    const own = cityQuestions({
      set: approved,
      keywords: leeds,
      city: london,
    }).find((q) => q.id === "own")
    expect(own).toEqual<Question>({
      id: "own",
      text: "Where can I get a own in London?",
      groupId: null,
      source: "ours",
      role: "counted",
      volume: null,
      lowConfidence: false,
      mustWin: false,
    })
  })

  it("skips a group missing from the city's keywords", () => {
    const ids = cityQuestions({
      set: approved,
      keywords: leeds,
      city: london,
    }).map((q) => q.id)
    expect(ids).toEqual(["big", "small", "wide", "own"])
  })

  it("refuses a search question on a left-out group", () => {
    const leftOut = set(
      [group({ id: "a", role: "leave-out", leaveOutReason: "price" })],
      { questions: [question({ id: "a" })] },
    )
    expect(() =>
      cityQuestions({ set: leftOut, keywords: leeds, city: london }),
    ).toThrow("Question a is not on a ready or wider group")
  })
})

describe("turnThreeNeeded", () => {
  const mustWin: Question = {
    id: "free",
    text: "Free eye test in London?",
    groupId: "free",
    source: "search",
    role: "weighted",
    volume: 2400,
    lowConfidence: false,
    mustWin: true,
  }
  const leftOut = { text: "Try Boots.", citedDomains: ["boots.com"] }

  it("is needed when a must-win answer leaves the brand out", () => {
    expect(turnThreeNeeded(mustWin, leftOut, brand)).toBe(true)
  })

  it("is not needed on a question that is not must win", () => {
    expect(
      turnThreeNeeded({ ...mustWin, mustWin: false }, leftOut, brand),
    ).toBe(false)
  })

  it("is not needed when turn 1 names the brand", () => {
    const named = { ...leftOut, text: "Try Specsavers or Boots." }
    expect(turnThreeNeeded(mustWin, named, brand)).toBe(false)
  })

  it("is not needed when turn 1 cites a brand domain", () => {
    const cited = { ...leftOut, citedDomains: ["www.specsavers.co.uk"] }
    expect(turnThreeNeeded(mustWin, cited, brand)).toBe(false)
  })
})
