import "server-only"
import { existsSync } from "node:fs"
import { dataForSeo } from "@/shared/config"
import {
  cityOfLocation,
  KeywordsFileSchema,
  slugify,
  type City,
  type DataForSeoLocation,
  type KeywordsFile,
} from "@/shared/domain"
import { readJsonOr } from "@/shared/store/json-file"
import { readLocations } from "@/shared/store/locations"
import { citySetPaths } from "@/shared/store/paths"
import { listCities } from "@/shared/store/sets"
import { auditSlug } from "./audit-slug"

/** Every city added to the audit, by name. */
export function loadCities(): City[] {
  return listCities(auditSlug)
}

/** The saved DataForSEO locations list, or null until it has been loaded. */
export function loadLocations(): DataForSeoLocation[] | null {
  return readLocations()
}

/**
 * The city a picked location code stands for, with its folder name, as the
 * scripts will save it; null for a code that is not a city in the saved list.
 */
export function loadCityLocation(
  code: string,
): { locationCode: number; city: City; slug: string } | null {
  const locationCode = Number(code)
  if (code === "" || !Number.isInteger(locationCode)) return null
  const city = cityOfLocation(readLocations() ?? [], locationCode, dataForSeo)
  if (!city) return null
  return { locationCode, city, slug: slugify(city.name) }
}

/** True once the city's volumes for the set are saved, so adding it again reuses them. */
export function hasCityVolumes(setId: string, city: string): boolean {
  return existsSync(citySetPaths({ auditSlug, city, setId }).keywords)
}

/** The city's saved volumes for the set, or null before they are fetched. */
export function loadCityVolumes(
  setId: string,
  city: string,
): KeywordsFile | null {
  if (slugify(city) !== city) return null
  return readJsonOr(
    citySetPaths({ auditSlug, city, setId }).keywords,
    KeywordsFileSchema,
    null,
  )
}
