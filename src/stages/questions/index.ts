import { promptVersions, questionLimits } from "../../shared/config"
import {
  KeywordsFileSchema,
  QuestionsFileSchema,
  findBusinessNames,
  namesToKeepOut,
  type AuditConfig,
  type CityRef,
  type KeywordsFile,
  type QuestionsFile,
  type StructuredModel,
} from "../../shared/domain"
import { readJson, readJsonOr, writeJson } from "../../shared/store/json-file"
import { cityPaths } from "../../shared/store/paths"
import { draftQuestions } from "./draft"
import { searchQuestion } from "./search-question"

export { approveQuestions } from "./approve"
export { buildCityQuestions } from "./city"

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
  const ours = previous?.questions.filter((q) => q.source === "ours") ?? []

  const file: QuestionsFile = {
    questions: [...fromSearch, ...ours],
    flaggedKeywords: flaggedKeywords(keywords, names),
    approval: null,
    draftUsage: drafted.usage,
    drafterModel: drafter.modelId,
    promptVersion: promptVersions.drafter,
  }
  writeJson(paths.questions, QuestionsFileSchema, file)
  return file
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
