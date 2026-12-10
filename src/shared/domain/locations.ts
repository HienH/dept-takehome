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
