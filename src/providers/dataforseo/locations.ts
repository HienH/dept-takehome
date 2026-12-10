import { z } from "zod"
import type { DataForSeoLocation, LocationSource } from "../../shared/domain"
import { requestDataForSeo, type DataForSeoCreds } from "./client"
import { parseOneTask, statusSchema } from "./response"

const locationSchema = z.object({
  location_code: z.number().int(),
  location_name: z.string(),
  location_code_parent: z.number().int().nullable(),
  country_iso_code: z.string(),
  location_type: z.string(),
})

const responseSchema = z.object({
  tasks: z.tuple([
    statusSchema.extend({ result: z.array(locationSchema).nullable() }),
  ]),
})

/** Google Ads locations for one country. Free. */
export function createDataForSeoLocations(
  creds: DataForSeoCreds,
): LocationSource {
  return {
    async list(countryIso) {
      // The docs do not say whether the country must be "gb" or "GB";
      // lowercase is unverified against the live API.
      const path = `keywords_data/google_ads/locations/${countryIso.toLowerCase()}`
      const raw = await requestDataForSeo(creds, path)
      const { result } = parseOneTask(raw, responseSchema).tasks[0]
      // A country always has locations, so none means a wrong request
      // (such as the country casing), never a list to save.
      if (!result || result.length === 0) {
        throw new Error(`DataForSEO: no locations from ${path}`)
      }
      return result.map((item): DataForSeoLocation => ({
        locationCode: item.location_code,
        name: item.location_name,
        parentCode: item.location_code_parent,
        countryIso: item.country_iso_code,
        type: item.location_type,
      }))
    },
  }
}
