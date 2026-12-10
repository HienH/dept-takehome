import { existsSync } from "node:fs"
import {
  hashQuestions,
  isSetUnchanged,
  QuestionsFileSchema,
  RunSettingsFileSchema,
  type CitySetRef,
  type QuestionSetRef,
  type QuestionsFile,
  type RunRef,
} from "../../shared/domain"
import { readJson, readJsonOr, writeOnce } from "../../shared/store/json-file"
import { citySetPaths, runPaths } from "../../shared/store/paths"
import { readSet } from "../../shared/store/sets"

/** The questions a run folder asks and the set they came from. */
export interface ApprovedQuestions {
  file: QuestionsFile
  questionSet: QuestionSetRef
}

/**
 * The city's questions for one approved set (SPEC "Step 4 decisions" 3 and 5).
 * Refuses a set that is not approved or changed since approval, city questions
 * that are not approved or were built from another version of the set, and a
 * run folder that started with another set, so one city runs one set a day. A
 * restart refuses if the city's questions were rebuilt after the run started,
 * so one run folder never mixes two question lists. Writes nothing.
 */
export function loadApprovedQuestions(
  ref: RunRef,
  setRef: CitySetRef,
): ApprovedQuestions {
  if (setRef.auditSlug !== ref.auditSlug || setRef.city !== ref.city) {
    throw new Error(
      `Set ${setRef.setId} for ${setRef.auditSlug}/${setRef.city} cannot run in ${ref.auditSlug}/${ref.city}.`,
    )
  }
  const questionSet = approvedSet(setRef)
  const source = citySetPaths(setRef).questions
  const file = readJson(source, QuestionsFileSchema)
  if (!file.approval) {
    throw new Error(`${source} is not approved yet; approve it first.`)
  }
  if (hashQuestions(file.questions) !== file.approval.hash) {
    throw new Error(
      `${source} changed after approval; build the city's questions again.`,
    )
  }
  if (file.questionSet?.fingerprint !== questionSet.fingerprint) {
    throw new Error(
      `${source} was not built from the approved set ${questionSet.id}; build the city's questions again.`,
    )
  }

  const paths = runPaths(ref)
  const settings = readJsonOr(paths.runSettings, RunSettingsFileSchema, null)
  if (settings && settings.questionSet?.id !== questionSet.id) {
    throw new Error(
      `${paths.runDir} already ran ${settings.questionSet?.name ?? "questions from before question sets"}; a city runs one question set a day.`,
    )
  }
  if (!existsSync(paths.runQuestions)) return { file, questionSet }
  const started = readJson(paths.runQuestions, QuestionsFileSchema)
  if (started.approval?.hash !== file.approval.hash) {
    throw new Error(
      `${source} was built again after this run started; start a new run folder instead of resuming ${ref.date}.`,
    )
  }
  return { file: started, questionSet }
}

/** The set as a run saves it; refuses one not approved or changed since. */
function approvedSet(setRef: CitySetRef): QuestionSetRef {
  const set = readSet(setRef.auditSlug, setRef.setId)
  // isSetUnchanged already needs an approval; the null check narrows the type.
  if (!isSetUnchanged(set) || set.approval === null) {
    throw new Error(
      `Set ${set.id} is not approved, or has changed since it was approved.`,
    )
  }
  return {
    id: set.id,
    name: set.approval.name,
    fingerprint: set.approval.fingerprint,
  }
}

/** Copies the approved questions into the run folder, once. */
export function saveRunCopy(ref: RunRef, file: QuestionsFile): void {
  const copy = runPaths(ref).runQuestions
  if (!existsSync(copy)) writeOnce(copy, QuestionsFileSchema, file)
}
