import {
  FailedTurnFileSchema,
  LabelFileSchema,
  RawTurnFileSchema,
  type FailedTurnFile,
  type LabelFile,
  type RawTurnFile,
  type RunRef,
} from "../domain"
import { readJsonDir } from "./json-file"
import { runPaths } from "./paths"

export function listRawTurns(ref: RunRef): RawTurnFile[] {
  return readJsonDir(runPaths(ref).rawDir, RawTurnFileSchema)
}

export function listFailures(ref: RunRef): FailedTurnFile[] {
  return readJsonDir(runPaths(ref).failuresDir, FailedTurnFileSchema)
}

export function listLabels(ref: RunRef): LabelFile[] {
  return readJsonDir(runPaths(ref).labelsDir, LabelFileSchema)
}
