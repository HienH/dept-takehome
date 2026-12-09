import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import type { z } from "zod"
import {
  FailedTurnFileSchema,
  LabelFileSchema,
  RawTurnFileSchema,
  type FailedTurnFile,
  type LabelFile,
  type RawTurnFile,
  type RunRef,
} from "../domain"
import { readJson } from "./json-file"
import { runPaths } from "./paths"

export function listRawTurns(ref: RunRef): RawTurnFile[] {
  return readAll(runPaths(ref).rawDir, RawTurnFileSchema)
}

export function listFailures(ref: RunRef): FailedTurnFile[] {
  return readAll(runPaths(ref).failuresDir, FailedTurnFileSchema)
}

export function listLabels(ref: RunRef): LabelFile[] {
  return readAll(runPaths(ref).labelsDir, LabelFileSchema)
}

/** Every JSON file in `dir`, in name order; a missing folder is empty. */
function readAll<T>(dir: string, schema: z.ZodType<T>): T[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => readJson(join(dir, name), schema))
}
