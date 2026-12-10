import { createHash } from "node:crypto"
import { z } from "zod"
import { TurnUsageSchema } from "./answers"
import type { AuditConfig, BrandSettings, City } from "./audit"
import { KeywordMetricSchema, type KeywordsFile } from "./keywords"
// Type-only: questions.ts imports QuestionSetRefSchema from here.
import type { Question } from "./questions"
import { isOnDomain, mentionsBrand } from "./rules/brand-match"
import { findBusinessNames, namesToKeepOut } from "./rules/business-name-check"
import { roleFor } from "./rules/question-role"

/**
 * ready: ready to book, weighted or counted by each city's volume.
 * wider: wider local demand, a separate line in every city.
 * leave-out: never asked, listed as left out with its reason.
 */
export const SetRoleSchema = z.enum(["ready", "wider", "leave-out"])
export type SetRole = z.infer<typeof SetRoleSchema>

export const SetGroupSchema = z.object({
  id: z.string(),
  label: z.string(),
  searches: z.array(z.string()).min(1),
  role: SetRoleSchema,
  leaveOutReason: z.string().nullable(),
  mustWin: z.boolean(),
  mustWinWhy: z.string().nullable(),
  /** Business names found in the group's searches. */
  flaggedNames: z.array(z.string()),
})
export type SetGroup = z.infer<typeof SetGroupSchema>

/** A question written with "{city}"; "ours" has no group and no searches. */
export const SetQuestionSchema = z.object({
  id: z.string(),
  groupId: z.string().nullable(),
  text: z.string(),
  source: z.enum(["search", "ours"]),
})
export type SetQuestion = z.infer<typeof SetQuestionSchema>

/** draft: groups to confirm; groups-confirmed: questions to write; approved: locked, can run. */
export const SetStatusSchema = z.enum(["draft", "groups-confirmed", "approved"])
export type SetStatus = z.infer<typeof SetStatusSchema>

export const SetApprovalSchema = z.object({
  fingerprint: z.string(),
  approvedAt: z.iso.datetime({ offset: true }),
  name: z.string(),
  /** Written by code against the set this one was copied from; null for a first set. */
  changeNote: z.string().nullable(),
  operatorNote: z.string().nullable(),
})
export type SetApproval = z.infer<typeof SetApprovalSchema>

/** `sets/<id>.json`: one question set of the brand, shared by every city run with it. */
export const QuestionSetFileSchema = z.object({
  id: z.string(),
  status: SetStatusSchema,
  createdAt: z.iso.datetime({ offset: true }),
  /** The slug of the city whose searches the groups were built from. */
  firstCity: z.string().nullable(),
  /** The id of the set this one was copied from. */
  basedOn: z.string().nullable(),
  suggestions: z.array(KeywordMetricSchema),
  groups: z.array(SetGroupSchema),
  questions: z.array(SetQuestionSchema),
  approval: SetApprovalSchema.nullable(),
  usage: z.object({
    dataForSeoUsd: z.number(),
    helper: TurnUsageSchema.nullable(),
  }),
})
export type QuestionSetFile = z.infer<typeof QuestionSetFileSchema>

/** What a city's questions and a run save about the set they came from. */
export const QuestionSetRefSchema = z.object({
  id: z.string(),
  name: z.string(),
  fingerprint: z.string(),
})
export type QuestionSetRef = z.infer<typeof QuestionSetRefSchema>

/** Sets are named by UK date: a set approved late on 11 Dec UK time is still 11 Dec. */
const ukShortDate = new Intl.DateTimeFormat("en-GB", {
  // Always a UK date by spec (SPEC "Step 4 decisions"); the domain cannot read config.
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
  year: "numeric",
})

/** "Questions approved 12 Dec 2026". */
export function setName(approvedAt: string): string {
  return `Questions approved ${ukShortDate.format(new Date(approvedAt))}`
}

/** "Draft question set, started 10 Dec 2026". */
export function draftSetName(createdAt: string): string {
  return `Draft question set, started ${ukShortDate.format(new Date(createdAt))}`
}

/** Puts the city's name in place of every "{city}". */
export function renderQuestionText(text: string, cityName: string): string {
  return text.replaceAll("{city}", cityName)
}

/**
 * The audit settings for one city run with a set: ready groups are asked,
 * wider groups are asked as separate, left-out groups are listed with their reason.
 */
export function auditForCity(
  brand: BrandSettings,
  city: City,
  set: QuestionSetFile,
): AuditConfig {
  const asked = set.groups.filter((group) => group.role !== "leave-out")
  const leftOut = set.groups.filter((group) => group.role === "leave-out")
  return {
    ...brand,
    city,
    keywordGroups: asked.map((group) => ({
      id: group.id,
      label: group.label,
      keywords: group.searches,
      ...(group.role === "wider" && { role: "separate" as const }),
      mustWin: group.mustWin,
    })),
    leftOutKeywords: leftOut.flatMap((group) =>
      group.searches.map((keyword) => ({
        keyword,
        reason: leaveOutReasonOf(group),
      })),
    ),
  }
}

function leaveOutReasonOf(group: SetGroup): string {
  if (group.leaveOutReason === null) {
    throw new Error(`Left-out group "${group.id}" has no reason`)
  }
  return group.leaveOutReason
}

/** sha256 over the groups and questions that change what a run asks. */
export function fingerprintSet(set: QuestionSetFile): string {
  // Arrays in a fixed field order, so the JSON never depends on key order.
  const fields = {
    groups: set.groups.map((g) => [
      g.id,
      g.label,
      g.searches,
      g.role,
      g.mustWin,
      g.mustWinWhy,
    ]),
    questions: set.questions.map((q) => [q.id, q.groupId, q.text, q.source]),
  }
  return createHash("sha256").update(JSON.stringify(fields)).digest("hex")
}

/** True when the set is approved and still matches its fingerprint. */
export function isSetUnchanged(set: QuestionSetFile): boolean {
  return (
    set.status === "approved" &&
    set.approval !== null &&
    set.approval.fingerprint === fingerprintSet(set)
  )
}

/** "1 reworded, 1 added since 10 Dec", diffing by group and question id. */
export function changeNote(
  previous: QuestionSetFile,
  next: QuestionSetFile,
  previousName: string,
): string {
  const oldQuestions = byId(previous.questions)
  const newQuestions = byId(next.questions)
  const oldGroups = byId(previous.groups)
  const kept = next.groups.flatMap((group) => {
    const old = oldGroups.get(group.id)
    return old ? [{ old, group }] : []
  })
  const counts: [number, string][] = [
    [
      next.questions.filter((q) => {
        const old = oldQuestions.get(q.id)
        return old !== undefined && old.text !== q.text
      }).length,
      "reworded",
    ],
    [next.questions.filter((q) => !oldQuestions.has(q.id)).length, "added"],
    [
      previous.questions.filter((q) => !newQuestions.has(q.id)).length,
      "removed",
    ],
    [
      kept.filter(({ old, group }) => old.role !== group.role).length,
      "role changed",
    ],
    [
      kept.filter(({ old, group }) => old.mustWin !== group.mustWin).length,
      "must win changed",
    ],
  ]
  const parts = counts
    .filter(([count]) => count > 0)
    .map(([count, what]) => `${count} ${what}`)
  if (parts.length === 0) return `No changes since ${previousName}`
  return `${parts.join(", ")} since ${previousName}`
}

function byId<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]))
}

/** Why a set question cannot be used, or null when it can. */
export function setQuestionProblem(
  text: string,
  names: string[],
): string | null {
  if (!text.includes("{city}")) {
    return 'The question needs "{city}" where the city goes'
  }
  const matched = findBusinessNames(text, names)
  if (matched.length > 0) {
    return `The question names a business: ${matched.join(", ")}`
  }
  return null
}

/** Checkpoint 1: the operator's groups, roles and must win; the set moves to groups-confirmed. */
export function confirmGroups(
  set: QuestionSetFile,
  groups: SetGroup[],
): QuestionSetFile {
  if (set.status === "approved") {
    throw new Error(`Set ${set.id} is approved; edit it as a new set`)
  }
  if (set.basedOn !== null) {
    refuseNewSearches(set.groups, groups, set.basedOn)
  }
  const noReason = groups.find(
    (group) => group.role === "leave-out" && group.leaveOutReason === null,
  )
  if (noReason) {
    throw new Error(`Left-out group "${noReason.id}" has no reason`)
  }
  return { ...set, status: "groups-confirmed", groups }
}

/** A copied set keeps the searches of the set it came from: no new ones. */
function refuseNewSearches(
  original: SetGroup[],
  groups: SetGroup[],
  originalId: string,
): void {
  const known = new Set(original.flatMap((group) => group.searches))
  const added = groups
    .flatMap((group) => group.searches)
    .filter((search) => !known.has(search))
  if (added.length > 0) {
    throw new Error(
      `A copy of set ${originalId} cannot add searches: ${added.join(", ")}`,
    )
  }
}

/** Saves drafted or edited questions on a set whose groups are confirmed. */
export function setDraftQuestions(
  set: QuestionSetFile,
  questions: SetQuestion[],
): QuestionSetFile {
  if (set.status !== "groups-confirmed") {
    throw new Error(
      `Set ${set.id} is ${set.status}; questions are written once its groups are confirmed`,
    )
  }
  return { ...set, questions }
}

/** Checkpoint 2: checks the set and locks it with its fingerprint, name and change note. */
export function approveSet(input: {
  set: QuestionSetFile
  previous: QuestionSetFile | null
  brand: BrandSettings
  limits: { maxFromSearch: number; maxOwn: number }
  now: string
  operatorNote: string | null
}): QuestionSetFile {
  const { set, previous, brand, limits, now, operatorNote } = input
  if (set.status !== "groups-confirmed") {
    throw new Error(
      `Set ${set.id} is ${set.status}; only a set with confirmed groups can be approved`,
    )
  }
  if ((previous?.id ?? null) !== set.basedOn) {
    throw new Error(
      `Set ${set.id} is based on ${set.basedOn ?? "no set"}, not ${previous?.id ?? "no set"}`,
    )
  }
  if (previous) refuseNewSearches(previous.groups, set.groups, previous.id)
  refuseBadQuestions(set, brand, limits)
  return {
    ...set,
    status: "approved",
    approval: {
      fingerprint: fingerprintSet(set),
      approvedAt: now,
      name: setName(now),
      changeNote: previous ? changeNote(previous, set, nameOf(previous)) : null,
      operatorNote,
    },
  }
}

function nameOf(set: QuestionSetFile): string {
  return set.approval?.name ?? draftSetName(set.createdAt)
}

/** One search question per asked group, within the limits, none naming a business. */
function refuseBadQuestions(
  set: QuestionSetFile,
  brand: BrandSettings,
  limits: { maxFromSearch: number; maxOwn: number },
): void {
  const fromSearch = set.questions.filter((q) => q.source === "search")
  const own = set.questions.filter((q) => q.source === "ours")
  const asked = new Set(
    set.groups
      .filter((group) => group.role !== "leave-out")
      .map((group) => group.id),
  )
  for (const question of fromSearch) {
    if (question.groupId === null || !asked.has(question.groupId)) {
      throw new Error(
        `Question ${question.id} is not on a ready or wider group`,
      )
    }
  }
  for (const groupId of asked) {
    const count = fromSearch.filter((q) => q.groupId === groupId).length
    if (count !== 1) {
      throw new Error(
        `Group "${groupId}" needs exactly one question from search, not ${count}`,
      )
    }
  }
  const grouped = own.find((q) => q.groupId !== null)
  if (grouped) {
    throw new Error(`Our own question ${grouped.id} cannot have a group`)
  }
  if (fromSearch.length > limits.maxFromSearch) {
    throw new Error(
      `${fromSearch.length} questions from search; at most ${limits.maxFromSearch}`,
    )
  }
  if (own.length > limits.maxOwn) {
    throw new Error(
      `${own.length} questions written by us; at most ${limits.maxOwn}`,
    )
  }
  const names = namesToKeepOut(brand)
  for (const question of set.questions) {
    const problem = setQuestionProblem(question.text, names)
    if (problem) throw new Error(`Question ${question.id}: ${problem}`)
  }
}

/** "Edit as a new set": a copy at the question step, based on `set`. */
export function copyAsDraft(
  set: QuestionSetFile,
  newId: string,
  now: string,
): QuestionSetFile {
  if (set.status !== "approved") {
    throw new Error(`Set ${set.id} is not approved; edit it in place`)
  }
  return {
    ...set,
    id: newId,
    status: "groups-confirmed",
    createdAt: now,
    basedOn: set.id,
    approval: null,
    // The copy has spent nothing yet; the original keeps its own costs.
    usage: { dataForSeoUsd: 0, helper: null },
  }
}

const ukDateParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/** The UK date of `now`, suffixed "-2", "-3" when taken. */
export function newSetId(now: string, taken: string[]): string {
  const parts = Object.fromEntries(
    ukDateParts
      .formatToParts(new Date(now))
      .map((part) => [part.type, part.value]),
  )
  const date = `${parts.year}-${parts.month}-${parts.day}`
  let id = date
  for (let n = 2; taken.includes(id); n++) id = `${date}-${n}`
  return id
}

/** The set's questions for one city, with that city's volumes and roles. */
export function cityQuestions(input: {
  set: QuestionSetFile
  keywords: KeywordsFile
  city: City
}): Question[] {
  const { set, keywords, city } = input
  const groups = byId(set.groups)
  const volumes = byId(keywords.groups)
  return set.questions.flatMap((q): Question[] => {
    const text = renderQuestionText(q.text, city.name)
    if (q.source === "ours") {
      return [
        {
          id: q.id,
          text,
          groupId: null,
          source: "ours",
          role: roleFor(null, "ours", false),
          volume: null,
          lowConfidence: false,
          mustWin: false,
        },
      ]
    }
    const group = q.groupId === null ? undefined : groups.get(q.groupId)
    if (!group || group.role === "leave-out") {
      throw new Error(`Question ${q.id} is not on a ready or wider group`)
    }
    // Every search of the group named a business in this city: not asked here.
    const found = volumes.get(group.id)
    if (!found) return []
    return [
      {
        id: q.id,
        text,
        groupId: group.id,
        source: "search",
        role: roleFor(found.volume, "search", group.role === "wider"),
        volume: found.volume,
        lowConfidence: found.lowConfidence,
        mustWin: group.mustWin,
      },
    ]
  })
}

/** Ask "Why didn't you mention {brand}?" only on a must-win question that left the brand out of turn 1. */
export function turnThreeNeeded(
  question: Question,
  turn1: { text: string; citedDomains: string[] },
  brand: BrandSettings,
): boolean {
  if (!question.mustWin) return false
  const cited = turn1.citedDomains.some((host) =>
    brand.brandDomains.some((domain) => isOnDomain(host, domain)),
  )
  return !cited && !mentionsBrand(turn1.text, brand.brandSpellings)
}
