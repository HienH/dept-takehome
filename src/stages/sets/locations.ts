import { dataForSeo } from "../../shared/config"
import type { DataForSeoLocation, LocationSource } from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { writeLocations } from "../../shared/store/locations"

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
  writeLocations(locations)
  return locations
}
