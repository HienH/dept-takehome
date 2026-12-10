import { z } from "zod"
import { paths } from "../config"
import { DataForSeoLocationSchema, type DataForSeoLocation } from "../domain"
import { readJsonOr, writeJson } from "./json-file"

const LocationsFileSchema = z.array(DataForSeoLocationSchema)

/** The saved DataForSEO locations list cities are picked from, or null until it is loaded. */
export function readLocations(): DataForSeoLocation[] | null {
  return readJsonOr(paths.locationsCache, LocationsFileSchema, null)
}

export function writeLocations(locations: DataForSeoLocation[]): void {
  writeJson(paths.locationsCache, LocationsFileSchema, locations)
}
