import { existsSync } from "node:fs"
import { run as runConfig } from "../../shared/config"
import {
  KeywordsFileSchema,
  RunSettingsFileSchema,
  type AnswerEngine,
  type AuditNames,
  type CitySetRef,
  type QuestionSetRef,
  type RunRef,
  type RunSettingsFile,
} from "../../shared/domain"
import { ukNow } from "../../shared/lib/run-window"
import { readJson, writeOnce } from "../../shared/store/json-file"
import { citySetPaths, runPaths } from "../../shared/store/paths"

/** The settings this run folder started with, or today's config for a new run. */
export function loadRunSettings(input: {
  ref: RunRef
  engines: AnswerEngine[]
  audit: AuditNames
  sample: boolean
  questionSet: QuestionSetRef
}): RunSettingsFile {
  const path = runPaths(input.ref).runSettings
  if (existsSync(path)) return readJson(path, RunSettingsFileSchema)
  return {
    audit: input.audit,
    sample: input.sample,
    runsPerQuestion: runConfig.runsPerQuestion,
    engines: input.engines.map((engine) => ({
      engine: engine.id,
      modelId: engine.modelId,
    })),
    startedAt: ukNow().iso,
    questionSet: input.questionSet,
  }
}

/**
 * Freezes the run settings and a copy of the city's keywords for the set in
 * the run folder, once, so later stages count from what this run started with.
 */
export function freezeRunInputs(
  ref: RunRef,
  setRef: CitySetRef,
  settings: RunSettingsFile,
): void {
  const paths = runPaths(ref)
  if (!existsSync(paths.runSettings)) {
    writeOnce(paths.runSettings, RunSettingsFileSchema, settings)
  }
  if (!existsSync(paths.runKeywords)) {
    const keywords = readJson(citySetPaths(setRef).keywords, KeywordsFileSchema)
    writeOnce(paths.runKeywords, KeywordsFileSchema, keywords)
  }
}
