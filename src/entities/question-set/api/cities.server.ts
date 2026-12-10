import "server-only"
import { z } from "zod"
import { paths } from "@/shared/config"
import {
  DataForSeoLocationSchema,
  type City,
  type DataForSeoLocation,
} from "@/shared/domain"
import { readJsonOr } from "@/shared/store/json-file"
import { listCities } from "@/shared/store/sets"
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
