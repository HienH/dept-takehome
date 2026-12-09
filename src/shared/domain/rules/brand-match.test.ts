import { describe, expect, it } from "vitest"
import type { Citation } from "../answers"
import { citesBrandDomain, mentionsBrand } from "./brand-match"

const spellings = ["specsavers", "spec savers"]

describe("mentionsBrand", () => {
  it.each([
    "Try Specsavers in Camden.",
    "SPECSAVERS has branches across London.",
    "Spec Savers offers free tests.",
    "Spec-Savers offers free tests.",
    "Book at Specsavers, Boots or Vision Express.",
    "Specsavers' opening hours vary.",
    "Specsavers's online booking is quick.",
    "Specsavers’ website lists every branch.",
    "Specsavers Opticians - Oxford St",
    "(Specsavers)",
  ])("finds the brand in %j", (text) => {
    expect(mentionsBrand(text, spellings)).toBe(true)
  })

  it.each([
    "Boots and Vision Express both offer eye tests.",
    "SpecsaversPlus is not the brand.",
    "Ask about spectacles and savers deals.",
    "",
  ])("does not find the brand in %j", (text) => {
    expect(mentionsBrand(text, spellings)).toBe(false)
  })
})

describe("citesBrandDomain", () => {
  const citation = (domain: string): Citation => ({
    url: `https://${domain}/`,
    domain,
    title: null,
    resolved: true,
  })

  it("matches the brand domain and its subdomains", () => {
    const domains = ["specsavers.co.uk"]
    expect(citesBrandDomain([citation("specsavers.co.uk")], domains)).toBe(true)
    expect(citesBrandDomain([citation("www.specsavers.co.uk")], domains)).toBe(
      true,
    )
  })

  it("ignores other domains, including look-alikes", () => {
    const domains = ["specsavers.co.uk"]
    expect(
      citesBrandDomain(
        [citation("boots.com"), citation("notspecsavers.co.uk")],
        domains,
      ),
    ).toBe(false)
  })

  it("is separate from named: a cited brand domain alone is not named", () => {
    const answer = {
      text: "Book an eye test online with a local optician.",
      citations: [citation("www.specsavers.co.uk")],
    }
    expect(mentionsBrand(answer.text, spellings)).toBe(false)
    expect(citesBrandDomain(answer.citations, ["specsavers.co.uk"])).toBe(true)
  })
})
