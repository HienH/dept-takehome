import { describe, expect, it } from "vitest"
import { checkQuestionText } from "./business-name-check"

// The brand spellings plus known chains, as the questions stage passes them.
const names = ["specsavers", "spec savers", "boots", "vision express"]

describe("checkQuestionText", () => {
  it("flags the brand", () => {
    expect(
      checkQuestionText(
        "Can I book an eye test at Specsavers in London?",
        names,
      ),
    ).toEqual({ ok: false, matched: ["specsavers"] })
  })

  it("flags known business names, every one it finds", () => {
    expect(
      checkQuestionText("Is Boots or Vision Express better in London?", names),
    ).toEqual({ ok: false, matched: ["boots", "vision express"] })
  })

  it("passes a clean question", () => {
    expect(
      checkQuestionText("Where can I book an eye test in London today?", names),
    ).toEqual({ ok: true, matched: [] })
  })

  it("does not flag NHS", () => {
    expect(
      checkQuestionText("Can I get a free NHS eye test in London?", names),
    ).toEqual({ ok: true, matched: [] })
  })

  it("matches whole words only", () => {
    expect(
      checkQuestionText(
        "Is there an eye test near the London bootcamp?",
        names,
      ),
    ).toEqual({ ok: true, matched: [] })
  })
})
