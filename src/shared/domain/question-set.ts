import { z } from "zod"
import { TurnUsageSchema } from "./answers"
import type { AuditConfig, BrandSettings, City } from "./audit"
import { KeywordMetricSchema, type KeywordsFile } from "./keywords"
// Type-only: questions.ts imports QuestionSetRefSchema from here.
import type { Question } from "./questions"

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
  /** The city slug the suggestions came from; null for an imported set. */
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
export function fingerprintSet(_set: QuestionSetFile): string {
  throw new Error("not implemented")
}

/** True when the set is approved and still matches its fingerprint. */
export function isSetUnchanged(_set: QuestionSetFile): boolean {
  throw new Error("not implemented")
}

/** "1 reworded, 1 added since 10 Dec", diffing by group and question id. */
export function changeNote(
  _previous: QuestionSetFile,
  _next: QuestionSetFile,
  _previousName: string,
): string {
  throw new Error("not implemented")
}

/** Why a set question cannot be used, or null when it can. */
export function setQuestionProblem(
  _text: string,
  _names: string[],
): string | null {
  throw new Error("not implemented")
}

/** Checkpoint 1: the operator's groups, roles and must win; the set moves to groups-confirmed. */
export function confirmGroups(
  _set: QuestionSetFile,
  _groups: SetGroup[],
): QuestionSetFile {
  throw new Error("not implemented")
}

/** Saves drafted or edited questions on a set whose groups are confirmed. */
export function setDraftQuestions(
  _set: QuestionSetFile,
  _questions: SetQuestion[],
): QuestionSetFile {
  throw new Error("not implemented")
}

/** Checkpoint 2: checks the set and locks it with its fingerprint, name and change note. */
export function approveSet(_input: {
  set: QuestionSetFile
  previous: QuestionSetFile | null
  brand: BrandSettings
  limits: { maxFromSearch: number; maxOwn: number }
  now: string
  operatorNote: string | null
}): QuestionSetFile {
  throw new Error("not implemented")
}

/** "Edit as a new set": a copy at the question step, based on `set`. */
export function copyAsDraft(
  _set: QuestionSetFile,
  _newId: string,
  _now: string,
): QuestionSetFile {
  throw new Error("not implemented")
}

/** The UK date of `now`, suffixed "-2", "-3" when taken. */
export function newSetId(_now: string, _taken: string[]): string {
  throw new Error("not implemented")
}

/** The set's questions for one city, with that city's volumes and roles. */
export function cityQuestions(_input: {
  set: QuestionSetFile
  keywords: KeywordsFile
  city: City
}): Question[] {
  throw new Error("not implemented")
}

/** Ask "Why didn't you mention {brand}?" only on a must-win question that left the brand out of turn 1. */
export function turnThreeNeeded(
  _question: Question,
  _turn1: { text: string; citedDomains: string[] },
  _brand: BrandSettings,
): boolean {
  throw new Error("not implemented")
}
