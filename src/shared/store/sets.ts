import { existsSync } from "node:fs"
import { z } from "zod"
import { savedKeywordChecks } from "../config"
import {
  CitySchema,
  QuestionSetFileSchema,
  slugify,
  type City,
  type CityRef,
  type QuestionSetFile,
} from "../domain"
import { subfolders } from "./folders"
import { readJson, readJsonDir, writeJson } from "./json-file"
import { auditDir, cityPaths, setPaths } from "./paths"

/** Every question set of the audit (`sets/*.json`), newest first. */
export function listSets(auditSlug: string): QuestionSetFile[] {
  return readJsonDir(setPaths(auditSlug).setsDir, QuestionSetFileSchema).sort(
    newestFirst,
  )
}

/** An approved set by its approval date, a set still in the works by its start date. */
function newestFirst(a: QuestionSetFile, b: QuestionSetFile): number {
  return (
    datedBy(b).localeCompare(datedBy(a)) ||
    b.createdAt.localeCompare(a.createdAt) ||
    b.id.localeCompare(a.id)
  )
}

function datedBy(set: QuestionSetFile): string {
  return set.approval?.approvedAt ?? set.createdAt
}

export function readSet(auditSlug: string, id: string): QuestionSetFile {
  return readJson(setPaths(auditSlug).setFile(id), QuestionSetFileSchema)
}

/** Saves a set; an approved set is locked, so its file is never overwritten. */
export function writeSet(auditSlug: string, set: QuestionSetFile): void {
  const file = setPaths(auditSlug).setFile(set.id)
  if (
    existsSync(file) &&
    readJson(file, QuestionSetFileSchema).status === "approved"
  ) {
    throw new Error(`${file} is approved and cannot change`)
  }
  writeJson(file, QuestionSetFileSchema, set)
}

/** Every city added to the audit, by name; folders without a `city.json` are not cities. */
export function listCities(auditSlug: string): City[] {
  return subfolders(auditDir(auditSlug))
    .map((city) => cityPaths({ auditSlug, city }).citySettings)
    .filter((file) => existsSync(file))
    .map((file) => readJson(file, CitySchema))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function readCity(ref: CityRef): City {
  return readJson(cityPaths(ref).citySettings, CitySchema)
}

/**
 * Writes the city's `city.json` when it has none and returns its folder. Refuses
 * a different place under the same folder name.
 */
export function ensureCity(auditSlug: string, city: City): CityRef {
  const ref = { auditSlug, city: slugify(city.name) }
  const file = cityPaths(ref).citySettings
  if (!existsSync(file)) {
    writeJson(file, CitySchema, city)
    return ref
  }
  const saved = readJson(file, CitySchema)
  if (saved.dataForSeoLocationCode !== city.dataForSeoLocationCode) {
    throw new Error(
      `${file} is location ${saved.dataForSeoLocationCode}, not ${city.dataForSeoLocationCode}`,
    )
  }
  return ref
}

/** The part of a saved DataForSEO volume reply that says what it asked for. */
const SavedCheckRequestSchema = z.object({
  tasks: z.tuple([
    z.object({
      data: z.object({
        location_code: z.number().int(),
        keywords: z.array(z.string()),
      }),
    }),
  ]),
})

/** The saved volume reply for the location that asked for every search, or null. */
export function savedCheckFor(
  locationCode: number,
  searches: string[],
): string | null {
  const covering = savedKeywordChecks
    .filter((check) => check.locationCode === locationCode)
    .find((check) => {
      const { data } = readJson(check.file, SavedCheckRequestSchema).tasks[0]
      return (
        data.location_code === locationCode &&
        searches.every((search) => data.keywords.includes(search))
      )
    })
  return covering?.file ?? null
}
