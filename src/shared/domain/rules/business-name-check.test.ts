import { describe, expect, it } from "vitest"
import { findBusinessNames } from "./business-name-check"

// The brand spellings plus known chains, as `namesToKeepOut` gives them.
const names = ["specsavers", "spec savers", "boots", "vision express"]

describe("findBusinessNames", () => {
  it("flags the brand", () => {
    expect(
      findBusinessNames(
        "Can I book an eye test at Specsavers in London?",
        names,
      ),
    ).toEqual(["specsavers"])
  })

  it("flags known business names, every one it finds", () => {
    expect(
      findBusinessNames("Is Boots or Vision Express better in London?", names),
    ).toEqual(["boots", "vision express"])
  })

  it("finds none in a clean question", () => {
    expect(
      findBusinessNames("Where can I book an eye test in London today?", names),
    ).toEqual([])
  })

  it("does not flag NHS", () => {
    expect(
      findBusinessNames("Can I get a free NHS eye test in London?", names),
    ).toEqual([])
  })

  it("matches whole words only", () => {
    expect(
      findBusinessNames(
        "Is there an eye test near the London bootcamp?",
        names,
      ),
    ).toEqual([])
  })
})
