import {
  KeywordsFileSchema,
  QuestionsFileSchema,
  cityQuestions,
  findBusinessNames,
  hashQuestions,
  isSetUnchanged,
  namesToKeepOut,
  type BrandSettings,
  type City,
  type CitySetRef,
  type QuestionSetFile,
  type QuestionsFile,
} from "../../shared/domain"
import { readJson, writeJson } from "../../shared/store/json-file"
import { citySetPaths } from "../../shared/store/paths"

/**
 * Writes the city's `questions.json` for an approved set, with no AI: the set's
 * questions with the city put in and this city's volumes and roles. Approved
 * with the set, so a set that is not approved, or changed since, is refused.
 */
export function buildCityQuestions(input: {
  brand: BrandSettings
  city: City
  set: QuestionSetFile
  ref: CitySetRef
}): QuestionsFile {
  const { brand, city, set, ref } = input
  if (ref.setId !== set.id) {
    throw new Error(`Set ${set.id} cannot write questions for set ${ref.setId}`)
  }
  if (!isSetUnchanged(set) || set.approval === null) {
    throw new Error(
      `Set ${set.id} is not approved, or has changed since it was approved`,
    )
  }
  const paths = citySetPaths(ref)
  const keywords = readJson(paths.keywords, KeywordsFileSchema)
  const questions = cityQuestions({ set, keywords, city })

  const file: QuestionsFile = {
    questions,
    flaggedKeywords: flaggedKeywords(set, namesToKeepOut(brand)),
    approval: {
      hash: hashQuestions(questions),
      approvedAt: set.approval.approvedAt,
    },
    draftUsage: null,
    drafterModel: "question-set",
    promptVersion: "question-set",
    questionSet: {
      id: set.id,
      name: set.approval.name,
      fingerprint: set.approval.fingerprint,
    },
  }
  writeJson(paths.questions, QuestionsFileSchema, file)
  return file
}

/**
 * The searches of the set's flagged groups, each with the business names it
 * contains: the names the set flagged, and the brand's names to keep out.
 */
function flaggedKeywords(
  set: QuestionSetFile,
  brandNames: string[],
): QuestionsFile["flaggedKeywords"] {
  return set.groups
    .filter((group) => group.flaggedNames.length > 0)
    .flatMap((group) => {
      const names = [...new Set([...group.flaggedNames, ...brandNames])]
      return group.searches
        .map((keyword) => ({
          keyword,
          matched: findBusinessNames(keyword, names),
        }))
        .filter((k) => k.matched.length > 0)
    })
}
