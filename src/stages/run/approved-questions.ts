import { existsSync } from "node:fs"
import {
  hashQuestions,
  QuestionsFileSchema,
  type Question,
  type RunRef,
} from "../../shared/domain"
import { readJson, writeOnce } from "../../shared/store/json-file"
import { cityPaths, runPaths } from "../../shared/store/paths"

/**
 * The questions this run folder asks (SPEC decision 14). Refuses unless
 * `questions.json` is approved and unchanged since, then copies it into the
 * run folder. A restart refuses if the questions were re-approved since the
 * run started, so one run folder never mixes two question sets.
 */
export function loadApprovedQuestions(ref: RunRef): Question[] {
  const source = cityPaths(ref).questions
  const file = readJson(source, QuestionsFileSchema)
  if (!file.approval) {
    throw new Error(`${source} is not approved yet; approve it first.`)
  }
  if (hashQuestions(file.questions) !== file.approval.hash) {
    throw new Error(
      `${source} changed after approval; review and approve it again.`,
    )
  }

  const copy = runPaths(ref).runQuestions
  if (!existsSync(copy)) {
    writeOnce(copy, QuestionsFileSchema, file)
    return file.questions
  }
  const started = readJson(copy, QuestionsFileSchema)
  if (started.approval?.hash !== file.approval.hash) {
    throw new Error(
      `${source} was approved again after this run started; start a new run folder instead of resuming ${ref.date}.`,
    )
  }
  return started.questions
}
