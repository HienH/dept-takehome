import { dataForSeo } from "../../shared/config"
import type { DataForSeoLocation, LocationSource } from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { writeLocations } from "../../shared/store/locations"

/** Refreshes the cached list cities are picked from. Free. */
export async function refreshLocations(
  source: LocationSource,
): Promise<DataForSeoLocation[]> {
  // The cache holds one country's list, the one every city is added in.
  const locations = await withRetry(() => source.list(dataForSeo.country))
  writeLocations(locations)
  return locations
}
