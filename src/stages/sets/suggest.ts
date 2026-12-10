import { existsSync } from "node:fs"
import { z } from "zod"
import { dataForSeo } from "../../shared/config"
import {
  findBusinessNames,
  namesToKeepOut,
  newSetId,
  slugify,
  type BrandSettings,
  type City,
  type KeywordIdeasSource,
  type KeywordMetric,
  type QuestionSetFile,
  type SetGroup,
  type StructuredModel,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { writeOnce } from "../../shared/store/json-file"
import { setPaths } from "../../shared/store/paths"
import { listSets, writeSet } from "../../shared/store/sets"
import { groupSearches } from "./group"
import type { ReplyGroup } from "./group-prompt"

/**
 * A new set from scratch: search suggestions for the seeds in the city, then
 * the grouper's groups, roles and must-win picks. Saved as a draft for the
 * operator to confirm. Searches that name a business never reach the grouper;
 * code leaves each one out with the names it matched.
 */
export async function runSuggestStage(input: {
  brand: BrandSettings
  city: City
  seeds: string[]
  ideas: KeywordIdeasSource
  grouper: StructuredModel
  auditSlug: string
  now: string
}): Promise<QuestionSetFile> {
  const { brand, city, seeds, ideas, grouper, auditSlug, now } = input
  const names = namesToKeepOut(brand)
  refuseBadSeeds(seeds, names)
  const id = freshSetId(auditSlug, now)

  const fetched = await withRetry(() =>
    ideas.ideas(seeds, city.dataForSeoLocationCode, city.languageCode),
  )
  writeOnce(setPaths(auditSlug).ideasRaw(id), z.unknown(), fetched.raw)
  const suggestions = uniqueSearches(fetched.metrics)
  if (suggestions.length === 0) {
    throw new Error(
      `No suggestions for ${seeds.join(", ")} in ${city.name}; the reply is saved as ${id}`,
    )
  }

  const checked = suggestions.map((metric) => ({
    metric,
    matched: findBusinessNames(metric.keyword, names),
  }))
  const toGroup = checked
    .filter((c) => c.matched.length === 0)
    .map((c) => c.metric)
  const grouped =
    toGroup.length === 0
      ? null
      : await groupSearches({
          grouper,
          service: brand.service,
          city: city.name,
          searches: toGroup,
        })

  const ids = new Set<string>()
  const set: QuestionSetFile = {
    id,
    status: "draft",
    createdAt: now,
    firstCity: slugify(city.name),
    basedOn: null,
    suggestions,
    groups: [
      ...(grouped?.groups ?? []).map((g) => fromReply(g, ids)),
      ...checked
        .filter((c) => c.matched.length > 0)
        .map((c) => namesBusiness(c.metric.keyword, c.matched, ids)),
    ],
    questions: [],
    approval: null,
    usage: { dataForSeoUsd: fetched.costUsd, helper: grouped?.usage ?? null },
  }
  writeSet(auditSlug, set)
  return set
}

/** The keyword query never names a business (SPEC pipeline step 1). */
function refuseBadSeeds(seeds: string[], names: string[]): void {
  if (seeds.length === 0 || seeds.length > dataForSeo.ideasMaxSeeds) {
    throw new Error(
      `Give 1 to ${dataForSeo.ideasMaxSeeds} seed searches, not ${seeds.length}`,
    )
  }
  if (seeds.some((seed) => seed.trim() === "")) {
    throw new Error("A seed search is empty")
  }
  const named = seeds.filter((s) => findBusinessNames(s, names).length > 0)
  if (named.length > 0) {
    throw new Error(`Seed searches name a business: ${named.join(", ")}`)
  }
}

/**
 * Today's set id, skipping ids taken by a set or by a saved suggestions reply
 * whose grouping failed, so a raw reply is never overwritten.
 */
function freshSetId(auditSlug: string, now: string): string {
  const taken = listSets(auditSlug).map((set) => set.id)
  let id = newSetId(now, taken)
  while (existsSync(setPaths(auditSlug).ideasRaw(id))) {
    taken.push(id)
    id = newSetId(now, taken)
  }
  return id
}

/** The first metric of each search, in reply order. */
function uniqueSearches(metrics: KeywordMetric[]): KeywordMetric[] {
  const first = new Map<string, KeywordMetric>()
  for (const metric of metrics) {
    if (!first.has(metric.keyword)) first.set(metric.keyword, metric)
  }
  return [...first.values()]
}

function fromReply(group: ReplyGroup, ids: Set<string>): SetGroup {
  const leftOut = group.role === "leave-out"
  return {
    id: uniqueId(group.label, ids),
    label: group.label,
    searches: group.searches,
    role: group.role,
    leaveOutReason: leftOut ? group.leaveOutReason : null,
    mustWin: group.mustWin,
    mustWinWhy: group.mustWin ? group.mustWinWhy : null,
    flaggedNames: group.flaggedNames,
  }
}

/** A search that names a business: left out on its own, whatever the grouper would say. */
function namesBusiness(
  search: string,
  matched: string[],
  ids: Set<string>,
): SetGroup {
  return {
    id: uniqueId(search, ids),
    label: search,
    searches: [search],
    role: "leave-out",
    leaveOutReason: `contains a business name: ${matched.join(", ")}`,
    mustWin: false,
    mustWinWhy: null,
    flaggedNames: matched,
  }
}

/** The label as a slug, suffixed "-2", "-3" when taken. */
function uniqueId(label: string, ids: Set<string>): string {
  const base = slugify(label) || "group"
  let id = base
  for (let n = 2; ids.has(id); n++) id = `${base}-${n}`
  ids.add(id)
  return id
}
