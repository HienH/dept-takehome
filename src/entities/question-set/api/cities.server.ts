import "server-only"
import { existsSync } from "node:fs"
import { z } from "zod"
import { dataForSeo, paths } from "@/shared/config"
import {
  cityFromLocation,
  DataForSeoLocationSchema,
  slugify,
  type City,
  type DataForSeoLocation,
} from "@/shared/domain"
import { readJsonOr } from "@/shared/store/json-file"
import { citySetPaths } from "@/shared/store/paths"
import { listCities } from "@/shared/store/sets"
import { cityType } from "../model/city-choices"
import { auditSlug } from "./audit-slug"

/** Every city added to the audit, by name. */
export function loadCities(): City[] {
  return listCities(auditSlug)
}

/** The saved DataForSEO locations list, or null until it has been loaded. */
export function loadLocations(): DataForSeoLocation[] | null {
  return readJsonOr(
    paths.locationsCache,
    z.array(DataForSeoLocationSchema),
    null,
  )
}

/**
 * The city a picked location code stands for, with its folder name, as the
 * scripts will save it; null for a code that is not a city in the saved list.
 */
export function loadCityLocation(
  code: string,
): { locationCode: number; city: City; slug: string } | null {
  const locations = loadLocations() ?? []
  const location = locations.find(
    (each) => String(each.locationCode) === code && each.type === cityType,
  )
  if (!location) return null
  const parent =
    locations.find((each) => each.locationCode === location.parentCode) ?? null
  const city = cityFromLocation(location, parent, dataForSeo)
  return { locationCode: location.locationCode, city, slug: slugify(city.name) }
}

/** True once the city's volumes for the set are saved, so adding it again reuses them. */
export function hasCityVolumes(setId: string, city: string): boolean {
  return existsSync(citySetPaths({ auditSlug, city, setId }).keywords)
}
