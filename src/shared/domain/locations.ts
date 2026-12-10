import { z } from "zod"
import type { City } from "./audit"

/**
 * One DataForSEO Google Ads location. `name` is DataForSEO's full name,
 * such as "London,England,United Kingdom".
 */
export const DataForSeoLocationSchema = z.object({
  locationCode: z.number().int(),
  name: z.string(),
  parentCode: z.number().int().nullable(),
  countryIso: z.string(),
  type: z.string(),
})
export type DataForSeoLocation = z.infer<typeof DataForSeoLocationSchema>

/** DataForSEO's location type for a city; only cities are added to an audit. */
export const cityType = "City"

/**
 * The city a location code names in the list, with its parent as its region;
 * null when the code is not a city in the list.
 */
export function cityOfLocation(
  locations: DataForSeoLocation[],
  locationCode: number,
  defaults: { country: string; languageCode: string; timezone: string },
): City | null {
  const location = locations.find(
    (each) => each.locationCode === locationCode && each.type === cityType,
  )
  if (!location) return null
  const parent =
    locations.find((each) => each.locationCode === location.parentCode) ?? null
  return cityFromLocation(location, parent, defaults)
}

/** A city's settings from its location; the region is the parent location, or the city itself when it has none. */
export function cityFromLocation(
  location: DataForSeoLocation,
  parent: DataForSeoLocation | null,
  defaults: { country: string; languageCode: string; timezone: string },
): City {
  const name = shortName(location)
  return {
    name,
    country: defaults.country,
    region: parent ? shortName(parent) : name,
    timezone: defaults.timezone,
    dataForSeoLocationCode: location.locationCode,
    languageCode: defaults.languageCode,
  }
}

/** "London,England,United Kingdom" becomes "London". */
function shortName(location: DataForSeoLocation): string {
  return location.name.replace(/,.*$/, "").trim()
}
