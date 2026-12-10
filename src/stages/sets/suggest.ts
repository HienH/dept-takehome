import { existsSync } from "node:fs"
import { z } from "zod"
import { dataForSeo, questionLimits } from "../../shared/config"
import {
  addUsage,
  findBusinessNames,
  keepAskedWithinLimit,
  noUsage,
  namesToKeepOut,
  newSetId,
  slugify,
  type BrandSettings,
  type City,
  type KeywordIdeasSource,
  type KeywordMetric,
  SetSuggestFailureFileSchema,
  type QuestionSetFile,
  type SetGroup,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { StructuredCallFailed } from "../../shared/lib/retry-with-reason"
import { ukNow } from "../../shared/lib/uk-time"
import { readJson, writeJson, writeOnce } from "../../shared/store/json-file"
import { setPaths } from "../../shared/store/paths"
import { listSets, writeSet } from "../../shared/store/sets"
import { groupSearches } from "./group"
import type { ReplyGroup } from "./group-prompt"

/**
 * A new set from scratch: search suggestions for the seeds in the city, then
 * the grouper's groups, roles and must-win picks. Saved as a draft for the
 * operator to confirm. Searches that name a business never reach the grouper;
 * code leaves each one out with the names it matched.
 *
 * When grouping fails, the paid suggestions and the usage of every grouping
 * attempt are saved as `<id>.failure.json`; passing that id as `reuse` groups
 * them again without a new DataForSEO call.
 */
export async function runSuggestStage(input: {
  brand: BrandSettings
  city: City
  seeds: string[]
  ideas: KeywordIdeasSource
  grouper: StructuredModel
  auditSlug: string
  now: string
  reuse: string | null
}): Promise<QuestionSetFile> {
  const { brand, city, seeds, grouper, auditSlug, now, reuse } = input
  const names = namesToKeepOut(brand)
  const paid =
    reuse === null
      ? await fetchSuggestions(input, names)
      : reusedSuggestions(auditSlug, reuse, city, seeds)
  const { id, suggestions, dataForSeoUsd, earlierHelper } = paid

  let set: QuestionSetFile
  try {
    if (suggestions.length === 0) {
      throw new Error(`No suggestions for ${seeds.join(", ")} in ${city.name}`)
    }
    const checked = suggestions.map((metric) => ({
      metric,
      matched: findBusinessNames(metric.keyword, names),
    }))
    const toGroup = checked
      .filter((c) => c.matched.length === 0)
      .map((c) => c.metric)
      .sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0))
      .slice(0, dataForSeo.groupMaxSearches)
    const grouped =
      toGroup.length === 0
        ? null
        : await groupSearches({
            grouper,
            service: brand.service,
            city: city.name,
            searches: toGroup,
            names,
          })

    const ids = new Set<string>()
    set = {
      id,
      status: "draft",
      createdAt: now,
      firstCity: slugify(city.name),
      basedOn: null,
      suggestions,
      groups: keepAskedWithinLimit(
        [
          ...(grouped?.groups ?? []).map((g) => fromReply(g, ids)),
          ...checked
            .filter((c) => c.matched.length > 0)
            .map((c) => namesBusiness(c.metric.keyword, c.matched, ids)),
        ],
        suggestions,
        questionLimits.maxFromSearch,
      ),
      questions: [],
      approval: null,
      usage: {
        dataForSeoUsd,
        helper: sumHelper(earlierHelper, grouped?.usage ?? null),
      },
    }
  } catch (error) {
    const helper = sumHelper(
      earlierHelper,
      error instanceof StructuredCallFailed ? error.usage : null,
    )
    writeJson(
      setPaths(auditSlug).suggestFailure(id),
      SetSuggestFailureFileSchema,
      {
        error: error instanceof Error ? error.message : String(error),
        failedAt: ukNow().iso,
        locationCode: city.dataForSeoLocationCode,
        languageCode: city.languageCode,
        seeds,
        suggestions,
        dataForSeoUsd,
        helper: helper ?? noUsage,
      },
    )
    throw new Error(
      `Grouping set ${id} failed; its suggestions are saved, reuse ${id} to group them again without a new DataForSEO call`,
      { cause: error },
    )
  }
  writeSet(auditSlug, set)
  return set
}

interface PaidSuggestions {
  id: string
  suggestions: KeywordMetric[]
  dataForSeoUsd: number
  /** Grouping usage from earlier failed runs on the same suggestions. */
  earlierHelper: TurnUsage | null
}

/** One paid DataForSEO call; its reply is saved raw before it is used. */
async function fetchSuggestions(
  input: {
    city: City
    seeds: string[]
    ideas: KeywordIdeasSource
    auditSlug: string
    now: string
  },
  names: string[],
): Promise<PaidSuggestions> {
  const { city, seeds, ideas, auditSlug, now } = input
  refuseBadSeeds(seeds, names)
  const id = freshSetId(auditSlug, now)
  const fetched = await withRetry(() =>
    ideas.ideas(seeds, city.dataForSeoLocationCode, city.languageCode),
  )
  writeOnce(setPaths(auditSlug).ideasRaw(id), z.unknown(), fetched.raw)
  return {
    id,
    suggestions: uniqueSearches(fetched.metrics),
    dataForSeoUsd: fetched.costUsd,
    earlierHelper: null,
  }
}

/** The suggestions of a failed grouping, for the same city and seeds only. */
function reusedSuggestions(
  auditSlug: string,
  id: string,
  city: City,
  seeds: string[],
): PaidSuggestions {
  const paths = setPaths(auditSlug)
  if (existsSync(paths.setFile(id))) {
    throw new Error(`Set ${id} is already saved; there is nothing to reuse`)
  }
  if (!existsSync(paths.suggestFailure(id))) {
    throw new Error(`Set ${id} has no failed grouping to reuse`)
  }
  const failure = readJson(
    paths.suggestFailure(id),
    SetSuggestFailureFileSchema,
  )
  const sameSeeds =
    [...failure.seeds].sort().join("\n") === [...seeds].sort().join("\n")
  if (
    failure.locationCode !== city.dataForSeoLocationCode ||
    failure.languageCode !== city.languageCode ||
    !sameSeeds
  ) {
    throw new Error(
      `Set ${id} was suggested for other seeds or another city; start a new set instead`,
    )
  }
  return {
    id,
    suggestions: failure.suggestions,
    dataForSeoUsd: failure.dataForSeoUsd,
    earlierHelper: failure.helper,
  }
}

function sumHelper(
  earlier: TurnUsage | null,
  now: TurnUsage | null,
): TurnUsage | null {
  if (earlier === null) return now
  return now === null ? earlier : addUsage(earlier, now)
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
