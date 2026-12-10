import "server-only"
import { existsSync } from "node:fs"
import { draftSetName, slugify, type QuestionSetFile } from "@/shared/domain"
import { setPaths } from "@/shared/store/paths"
import { listRunRefs } from "@/shared/store/runs"
import { listSets, readCity, readSet } from "@/shared/store/sets"
import type { HomeBlock } from "../model/city-run"
import { setHeading, type SetHeading } from "../model/set-heading"
import { newestRunFirst, runSetId } from "./run-set.server"
import { cityRun } from "./runs.server"
import { auditSlug } from "./audit-slug"
import { loadFirstCity } from "./cities.server"

/** Every question set, newest first, each with the city runs that used it. */
export function loadHome(): HomeBlock[] {
  const runs = listRunRefs(auditSlug)
    .map((ref) => ({ ref, setId: runSetId(ref) }))
    .sort((a, b) => newestRunFirst(a.ref, b.ref))
  return listSets(auditSlug).map((set) => ({
    set,
    name: set.approval?.name ?? draftSetName(set.createdAt),
    heading: loadSetHeading(set),
    rows: runs
      .filter((run) => run.setId === set.id)
      .map(({ ref }) => ({ city: readCity(ref), run: cityRun(ref) })),
  }))
}

/** One set by id, or null when there is no such set. */
export function loadSet(id: string): QuestionSetFile | null {
  // Set ids are slugs; anything else (such as "..") is not a set file.
  if (slugify(id) !== id) return null
  if (!existsSync(setPaths(auditSlug).setFile(id))) return null
  return readSet(auditSlug, id)
}

/** The set's title and origin line, named after its first city. */
export function loadSetHeading(set: QuestionSetFile): SetHeading {
  return setHeading(set, loadFirstCity(set)?.name ?? null)
}
