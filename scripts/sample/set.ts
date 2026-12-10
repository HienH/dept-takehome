import { createDataForSeoSaved } from "../../src/providers/dataforseo"
import type { KeywordIdeasSource } from "../../src/shared/domain"
import { readSet } from "../../src/shared/store/sets"
import { auditSlug as brandAuditSlug } from "../cli"
import { sampleQuestions } from "./answers"
import { businesses } from "./brand"
import { sampleModel } from "./models"

/**
 * The sample set is built on the real London eye test searches: the groups,
 * roles and left-out reasons of the brand's hand-made first set, so the
 * sample shows real London search volumes. Only the must-win picks change:
 * free and children's eye tests, so the report shows more than one.
 */
const handMade = readSet(brandAuditSlug, "2026-12-10")

const mustWinWhy = new Map([
  [
    "free-eye-test",
    `${businesses.clearsight.name} does NHS eye tests at every branch; free tests bring in most first visits`,
  ],
  [
    "childrens-eye-test",
    `${businesses.clearsight.name} tests children from age 3, and parents book for the whole family`,
  ],
])

/** What the fake grouper returns: every suggested search in one group. */
const grouping = {
  groups: handMade.groups.map((group) => ({
    label: group.label,
    searches: group.searches,
    role: group.role,
    leaveOutReason: group.leaveOutReason,
    mustWin: mustWinWhy.has(group.id),
    mustWinWhy: mustWinWhy.get(group.id) ?? null,
    flaggedNames: group.flaggedNames,
  })),
}

/** The saved London volume check, which covers every search of the set. */
export const savedLondonCheck = "data/keyword-check/london-2026-12-09.json"

/**
 * A fake suggestions source: the set's searches with their saved London
 * volumes, whatever the seeds. Free, and nothing is fetched.
 */
export const sampleIdeas: KeywordIdeasSource = {
  async ideas(_seeds, locationCode, languageCode) {
    const searches = grouping.groups.flatMap((group) => group.searches)
    const saved = await createDataForSeoSaved(savedLondonCheck).fetch(
      searches,
      locationCode,
      languageCode,
    )
    return { ...saved, raw: { sample: true, replayedFrom: savedLondonCheck } }
  },
}

/** Returns the grouping above; the stage checks it holds every search once. */
export const sampleGrouper = sampleModel(() => grouping)

/** Returns the scripted questions; the stage checks one covers every asked group. */
export const sampleDrafter = sampleModel(() => ({
  questions: sampleQuestions,
}))
