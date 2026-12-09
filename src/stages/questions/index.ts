import { questionLimits } from "../../shared/config"
import {
  KeywordsFileSchema,
  QuestionsFileSchema,
  findBusinessNames,
  hashQuestions,
  namesToKeepOut,
  roleFor,
  type AuditConfig,
  type CityRef,
  type KeywordsFile,
  type Question,
  type QuestionsFile,
  type StructuredModel,
} from "../../shared/domain"
import { readJson, readJsonOr, writeJson } from "../../shared/store/json-file"
import { cityPaths } from "../../shared/store/paths"
import { checkQuestion, draftQuestions } from "./draft"

/**
 * DRAFT: writes `questions.json` for the operator to review. Redrafting keeps
 * the questions written by us and clears any approval.
 */
export async function runQuestionsStage(input: {
  audit: AuditConfig
  ref: CityRef
  drafter: StructuredModel
}): Promise<QuestionsFile> {
  const { audit, ref, drafter } = input
  const paths = cityPaths(ref)
  const keywords = readJson(paths.keywords, KeywordsFileSchema)
  const previous = readJsonOr(paths.questions, QuestionsFileSchema, null)
  const names = namesToKeepOut(audit)

  const drafted = await draftQuestions({
    drafter,
    service: audit.service,
    city: audit.city.name,
    groups: keywords.groups.map((g) => ({
      id: g.id,
      keywords: g.keywords.map((k) => k.keyword),
    })),
    namesToKeepOut: names,
  })
  // The drafter returns the groups sorted by booking intent; the cap keeps the top.
  const fromSearch = drafted.questions
    .slice(0, questionLimits.maxFromSearch)
    .map((q) => searchQuestion(audit, keywords, q.groupId, q.text))

  const file: QuestionsFile = {
    questions: [...fromSearch, ...ourQuestions(previous)],
    flaggedKeywords: flaggedKeywords(keywords, names),
    approval: null,
    draftUsage: drafted.usage,
  }
  writeJson(paths.questions, QuestionsFileSchema, file)
  return file
}

/**
 * Marks `questions.json` approved with a hash of its questions (SPEC decision
 * 14). Edited questions are checked again first, as drafted ones were.
 */
export function approveQuestions(input: {
  audit: AuditConfig
  ref: CityRef
}): QuestionsFile {
  const { audit, ref } = input
  const path = cityPaths(ref).questions
  const file = readJson(path, QuestionsFileSchema)
  checkBeforeApproval(file.questions, audit)
  const approved: QuestionsFile = {
    ...file,
    approval: {
      hash: hashQuestions(file.questions),
      approvedAt: new Date().toISOString(),
    },
  }
  writeJson(path, QuestionsFileSchema, approved)
  return approved
}

function searchQuestion(
  audit: AuditConfig,
  keywords: KeywordsFile,
  groupId: string,
  text: string,
): Question {
  const group = keywords.groups.find((g) => g.id === groupId)
  const config = audit.keywordGroups.find((g) => g.id === groupId)
  if (!group || !config) {
    throw new Error(`Group "${groupId}" is not in keywords.json and the config`)
  }
  return {
    id: group.id,
    text,
    groupId: group.id,
    source: "search",
    role: roleFor(group.volume, "search", config.role === "separate"),
    volume: group.volume,
    lowConfidence: group.lowConfidence,
    mustWin: config.mustWin ?? false,
  }
}

function ourQuestions(previous: QuestionsFile | null): Question[] {
  return previous?.questions.filter((q) => q.source === "ours") ?? []
}

/** Left-out keywords that contain a business name, with the names matched. */
function flaggedKeywords(
  keywords: KeywordsFile,
  names: string[],
): QuestionsFile["flaggedKeywords"] {
  return keywords.leftOut
    .map((k) => ({
      keyword: k.keyword,
      matched: findBusinessNames(k.keyword, names),
    }))
    .filter((k) => k.matched.length > 0)
}

function checkBeforeApproval(questions: Question[], audit: AuditConfig): void {
  const ids = questions.map((q) => q.id)
  const duplicate = ids.find((id, i) => ids.indexOf(id) !== i)
  if (duplicate) throw new Error(`Question id "${duplicate}" is used twice`)
  checkLimit(questions, "search", questionLimits.maxFromSearch)
  checkLimit(questions, "ours", questionLimits.maxOwn)
  const names = namesToKeepOut(audit)
  for (const q of questions) checkQuestion(q.text, audit.city.name, names)
}

function checkLimit(
  questions: Question[],
  source: Question["source"],
  max: number,
): void {
  const count = questions.filter((q) => q.source === source).length
  if (count > max) {
    throw new Error(`${count} "${source}" questions, at most ${max} allowed`)
  }
}
