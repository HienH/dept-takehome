import { createHash } from "node:crypto"
import { z } from "zod"
import { TurnUsageSchema } from "./answers"
import type { AuditConfig, BrandSettings, City } from "./audit"
import {
  KeywordMetricSchema,
  type KeywordMetric,
  type KeywordsFile,
} from "./keywords"
// Type-only: questions.ts imports QuestionSetRefSchema from here.
import type { Question } from "./questions"
import { citesBrandDomain, mentionsBrand } from "./rules/brand-match"
import {
  findBusinessNames,
  namesBusinessReason,
  namesToKeepOut,
} from "./rules/business-name-check"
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

/**
 * `sets/raw/<id>.failure.json`: suggestions whose grouping failed after
 * retries. The suggestions and every reply were paid for, so they are kept;
 * a rerun reusing this id groups them again without a new DataForSEO call.
 */
export const SetSuggestFailureFileSchema = z.object({
  error: z.string(),
  failedAt: z.iso.datetime({ offset: true }),
  locationCode: z.number().int(),
  languageCode: z.string(),
  seeds: z.array(z.string()),
  suggestions: z.array(KeywordMetricSchema),
  dataForSeoUsd: z.number(),
  /** Summed over every failed grouping attempt, reruns included. */
  helper: TurnUsageSchema,
})
export type SetSuggestFailureFile = z.infer<typeof SetSuggestFailureFileSchema>

/** Sets are named by UK date: a set approved late on 11 Dec UK time is still 11 Dec. */
const ukShortDate = new Intl.DateTimeFormat("en-GB", {
  // Always a UK date by spec (SPEC "Step 4 decisions"); the domain cannot read config.
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
  year: "numeric",
})

/** "12 Dec 2026": the UK day a set was started or approved. */
export function setDate(dateTime: string): string {
  return ukShortDate.format(new Date(dateTime))
}

/** "Questions approved 12 Dec 2026". */
export function setName(approvedAt: string): string {
  return `Questions approved ${setDate(approvedAt)}`
}

/** "10 Dec": the UK day a set was approved, for its change note. */
const ukDayMonth = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "numeric",
  month: "short",
})

/** "Draft question set, started 10 Dec 2026". */
export function draftSetName(createdAt: string): string {
  return `Draft question set, started ${setDate(createdAt)}`
}

/** Puts the city's name in place of every "{city}". */
export function renderQuestionText(text: string, cityName: string): string {
  return text.replaceAll("{city}", cityName)
}

/**
 * The audit settings for one city run with a set: ready groups are asked,
 * wider groups are asked as separate, left-out groups are listed with their
 * reason. A group with flagged business names is left out whatever its role,
 * so a search that names a business never counts.
 */
export function auditForCity(
  brand: BrandSettings,
  city: City,
  set: QuestionSetFile,
): AuditConfig {
  const asked = set.groups.filter((group) => !isLeftOut(group))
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
    leftOutKeywords: leftOutSearches(set),
  }
}

/** Every search the set never asks about, with the reason its group is left out. */
export function leftOutSearches(
  set: QuestionSetFile,
): { keyword: string; reason: string }[] {
  return set.groups.filter(isLeftOut).flatMap((group) =>
    group.searches.map((keyword) => ({
      keyword,
      reason: leaveOutReasonOf(group),
    })),
  )
}

function isLeftOut(group: SetGroup): boolean {
  return group.role === "leave-out" || group.flaggedNames.length > 0
}

function leaveOutReasonOf(group: SetGroup): string {
  if (group.flaggedNames.length > 0) {
    return namesBusinessReason(group.flaggedNames)
  }
  if (group.leaveOutReason === null) {
    throw new Error(`Left-out group "${group.id}" has no reason`)
  }
  return group.leaveOutReason
}

/** sha256 over the groups and questions that change what a run asks. */
export function fingerprintSet(set: QuestionSetFile): string {
  // Sorted by id, with fields in a fixed order, so reordering is not a change.
  const fields = {
    groups: sortById(set.groups).map((g) => [
      g.id,
      g.label,
      [...g.searches].sort(),
      g.role,
      g.mustWin,
      g.mustWinWhy,
    ]),
    questions: sortById(set.questions).map((q) => [
      q.id,
      q.groupId,
      q.text,
      q.source,
    ]),
  }
  return createHash("sha256").update(JSON.stringify(fields)).digest("hex")
}

function sortById<T extends { id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.id.localeCompare(b.id))
}

/** True when the set is approved and still matches its fingerprint. */
export function isSetUnchanged(set: QuestionSetFile): boolean {
  return (
    set.status === "approved" &&
    set.approval !== null &&
    set.approval.fingerprint === fingerprintSet(set)
  )
}

/**
 * What city questions and a run save about the set: refuses a set that is not
 * approved or has changed since. `approvedAt` dates the city's questions.
 */
export function approvedSetRef(set: QuestionSetFile): {
  ref: QuestionSetRef
  approvedAt: string
} {
  // isSetUnchanged already needs an approval; the null check narrows the type.
  if (!isSetUnchanged(set) || set.approval === null) {
    throw new Error(
      `Set ${set.id} is not approved, or has changed since it was approved`,
    )
  }
  const { name, fingerprint, approvedAt } = set.approval
  return { ref: { id: set.id, name, fingerprint }, approvedAt }
}

/**
 * "1 reworded, 1 added since 10 Dec", diffing by group and question id. It
 * names every field the fingerprint covers, so no fingerprint change goes unnoted.
 */
export function changeNote(
  previous: QuestionSetFile,
  next: QuestionSetFile,
  since: string,
): string {
  const questions = diffById(previous.questions, next.questions)
  const groups = diffById(previous.groups, next.groups)
  const counts: [number, string][] = [
    [questions.changed((o, n) => o.text !== n.text), "reworded"],
    [questions.added, "added"],
    [questions.removed, "removed"],
    [
      questions.changed(
        (o, n) => o.groupId !== n.groupId || o.source !== n.source,
      ),
      "moved",
    ],
    [groups.added, groupsWord(groups.added, "added")],
    [groups.removed, groupsWord(groups.removed, "removed")],
    [
      groups.changed(
        (o, n) =>
          o.label !== n.label ||
          o.mustWinWhy !== n.mustWinWhy ||
          [...o.searches].sort().join("\n") !==
            [...n.searches].sort().join("\n"),
      ),
      "group edited",
    ],
    [groups.changed((o, n) => o.role !== n.role), "role changed"],
    [groups.changed((o, n) => o.mustWin !== n.mustWin), "must win changed"],
  ]
  return `${counts
    .filter(([count]) => count > 0)
    .map(([count, what]) => `${count} ${what}`)
    .join(", ")} since ${since}`
}

function groupsWord(count: number, what: string): string {
  return `${count === 1 ? "group" : "groups"} ${what}`
}

/** Added, removed and kept items by id; `changed` counts the kept ones that differ. */
function diffById<T extends { id: string }>(previous: T[], next: T[]) {
  const before = new Map(previous.map((item) => [item.id, item]))
  const after = new Set(next.map((item) => item.id))
  const kept = next.flatMap((item) => {
    const old = before.get(item.id)
    return old ? [[old, item] as const] : []
  })
  return {
    added: next.filter((item) => !before.has(item.id)).length,
    removed: previous.filter((item) => !after.has(item.id)).length,
    changed: (differs: (old: T, next: T) => boolean) =>
      kept.filter(([old, item]) => differs(old, item)).length,
  }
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
/**
 * Keeps at most `max` groups asked, since each gets one question: past that,
 * the asked groups with the fewest monthly searches are left out, must win
 * last. The operator can still change any of them.
 */
export function keepAskedWithinLimit(
  groups: SetGroup[],
  suggestions: KeywordMetric[],
  max: number,
): SetGroup[] {
  const volumes = new Map(suggestions.map((s) => [s.keyword, s.volume ?? 0]))
  const monthly = (group: SetGroup) =>
    group.searches.reduce((sum, search) => sum + (volumes.get(search) ?? 0), 0)
  const asked = groups.filter((group) => group.role !== "leave-out")
  const dropped = new Set(
    [...asked]
      .sort(
        (a, b) =>
          Number(a.mustWin) - Number(b.mustWin) || monthly(a) - monthly(b),
      )
      .slice(0, Math.max(0, asked.length - max))
      .map((group) => group.id),
  )
  return groups.map((group) =>
    dropped.has(group.id)
      ? {
          ...group,
          role: "leave-out",
          leaveOutReason: `Over the limit of ${max} questions: fewer searches than the groups kept`,
          mustWin: false,
          mustWinWhy: null,
        }
      : group,
  )
}

export function confirmGroups(
  set: QuestionSetFile,
  groups: SetGroup[],
  maxFromSearch: number,
): QuestionSetFile {
  if (set.status === "approved") {
    throw new Error(`Set ${set.id} is approved; edit it as a new set`)
  }
  const noReason = groups.find(
    (group) => group.role === "leave-out" && group.leaveOutReason === null,
  )
  if (noReason) {
    throw new Error(`Left-out group "${noReason.id}" has no reason`)
  }
  // Each kept group gets one question, and a set asks at most this many.
  const kept = groups.filter((group) => group.role !== "leave-out").length
  if (kept > maxFromSearch) {
    throw new Error(
      `${kept} groups are kept, but at most ${maxFromSearch} can have a question. Leave out ${kept - maxFromSearch} more.`,
    )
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
  if (previous) refuseUnchangedCopy(previous, set)
  refuseBadQuestions(set, brand, limits)
  return {
    ...set,
    status: "approved",
    approval: {
      fingerprint: fingerprintSet(set),
      approvedAt: now,
      name: setName(now),
      changeNote: previous
        ? changeNote(previous, set, approvedDay(previous))
        : null,
      operatorNote,
    },
  }
}

/** A copy must come from an approved set, add no searches and change something. */
function refuseUnchangedCopy(
  previous: QuestionSetFile,
  set: QuestionSetFile,
): void {
  const day = approvedDay(previous)
  refuseNewSearches(previous.groups, set.groups, previous.id)
  if (fingerprintSet(set) === fingerprintSet(previous)) {
    throw new Error(`Nothing changed since ${day}; there is nothing to approve`)
  }
}

/** "10 Dec", the UK day the set was approved. */
function approvedDay(set: QuestionSetFile): string {
  if (set.approval === null) throw new Error(`Set ${set.id} is not approved`)
  return ukDayMonth.format(new Date(set.approval.approvedAt))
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
  const groups = new Map(set.groups.map((group) => [group.id, group]))
  const volumes = new Map(keywords.groups.map((group) => [group.id, group]))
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
  const cited = citesBrandDomain(
    turn1.citedDomains.map((domain) => ({ domain })),
    brand.brandDomains,
  )
  return !cited && !mentionsBrand(turn1.text, brand.brandSpellings)
}
