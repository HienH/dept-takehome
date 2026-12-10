import {
  KeywordsFileSchema,
  QuestionsFileSchema,
  cityQuestions,
  hashQuestions,
  isSetUnchanged,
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
  city: City
  set: QuestionSetFile
  ref: CitySetRef
}): QuestionsFile {
  const { city, set, ref } = input
  if (ref.setId !== set.id) {
    throw new Error(`Set ${set.id} cannot write questions for set ${ref.setId}`)
  }
  // isSetUnchanged already needs an approval; the null check narrows the type.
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
    // Every search that names a business is already in keywords.json's left-out
    // list, with its volume and reason; listing it here too would show it twice.
    flaggedKeywords: [],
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
