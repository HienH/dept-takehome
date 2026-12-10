import "server-only"
import { existsSync } from "node:fs"
import {
  draftSetName,
  ProgressFileSchema,
  RunSettingsFileSchema,
  slugify,
  type QuestionSetFile,
  type RunRef,
} from "@/shared/domain"
import { readJsonOr } from "@/shared/store/json-file"
import { runPaths, setPaths } from "@/shared/store/paths"
import { listRunRefs } from "@/shared/store/runs"
import { listSets, readCity, readSet } from "@/shared/store/sets"
import type { HomeBlock } from "../model/home-block"
import { auditSlug } from "./audit-slug"

/** Every question set, newest first, each with the city runs that used it. */
export function loadHome(): HomeBlock[] {
  const runs = listRunRefs(auditSlug)
    .map((ref) => ({ ref, setId: runSetId(ref) }))
    .sort((a, b) => newestFirst(a.ref, b.ref))
  return listSets(auditSlug).map((set) => ({
    set,
    name: set.approval?.name ?? draftSetName(set.createdAt),
    rows: runs
      .filter((run) => run.setId === set.id)
      .map(({ ref }) => ({
        city: readCity(ref),
        ref,
        hasReport: existsSync(runPaths(ref).report),
      })),
  }))
}

/**
 * The set a run folder was run with: the one its frozen settings name, or,
 * before the run stage has frozen them, the one its progress file names.
 * Runs from before step 4 have neither.
 */
function runSetId(ref: RunRef): string | null {
  const paths = runPaths(ref)
  const settings = readJsonOr(paths.runSettings, RunSettingsFileSchema, null)
  if (settings) return settings.questionSet?.id ?? null
  return readJsonOr(paths.progress, ProgressFileSchema, null)?.setId ?? null
}

/** Newest date first; same-day runs by city, so the order is stable. */
function newestFirst(a: RunRef, b: RunRef): number {
  return b.date.localeCompare(a.date) || a.city.localeCompare(b.city)
}

/** One set by id, or null when there is no such set. */
export function loadSet(id: string): QuestionSetFile | null {
  // Set ids are slugs; anything else (such as "..") is not a set file.
  if (slugify(id) !== id) return null
  if (!existsSync(setPaths(auditSlug).setFile(id))) return null
  return readSet(auditSlug, id)
}
