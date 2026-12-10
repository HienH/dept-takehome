import { z } from "zod"
import { dataForSeo, paths } from "../../shared/config"
import {
  DataForSeoLocationSchema,
  type DataForSeoLocation,
  type LocationSource,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { writeJson } from "../../shared/store/json-file"

/** Refreshes the cached list cities are picked from. Free. */
export async function refreshLocations(input: {
  source: LocationSource
  country: string
}): Promise<DataForSeoLocation[]> {
  const { source, country } = input
  // The cache holds one country's list, the one every city is added in.
  if (country !== dataForSeo.country) {
    throw new Error(
      `Cities are added in ${dataForSeo.country} only, not ${country}`,
    )
  }
  const locations = await withRetry(() => source.list(country))
  writeJson(paths.locationsCache, z.array(DataForSeoLocationSchema), locations)
  return locations
}
