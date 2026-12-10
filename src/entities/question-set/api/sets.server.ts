import "server-only"
import { existsSync } from "node:fs"
import { draftSetName, slugify, type QuestionSetFile } from "@/shared/domain"
import { runPaths, setPaths } from "@/shared/store/paths"
import { listRunRefs } from "@/shared/store/runs"
import { listSets, readCity, readSet } from "@/shared/store/sets"
import type { HomeBlock } from "../model/home-block"
import { newestRunFirst, runSetId } from "./run-set.server"
import { auditSlug } from "./audit-slug"

/** Every question set, newest first, each with the city runs that used it. */
export function loadHome(): HomeBlock[] {
  const runs = listRunRefs(auditSlug)
    .map((ref) => ({ ref, setId: runSetId(ref) }))
    .sort((a, b) => newestRunFirst(a.ref, b.ref))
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

/** One set by id, or null when there is no such set. */
export function loadSet(id: string): QuestionSetFile | null {
  // Set ids are slugs; anything else (such as "..") is not a set file.
  if (slugify(id) !== id) return null
  if (!existsSync(setPaths(auditSlug).setFile(id))) return null
  return readSet(auditSlug, id)
}
