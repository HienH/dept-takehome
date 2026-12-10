import type { AuditNames } from "@/shared/domain"

/** The option value that turns a filter off. */
export const all = "all"

/** Each filter holds a display name from the audit, or `all`. */
export type Filters = Record<keyof AuditNames, string>

export const filterKeys: (keyof Filters)[] = ["brand", "service", "city"]

export const noFilters: Filters = { brand: all, service: all, city: all }

export const filterLabels: Record<
  keyof Filters,
  { label: string; all: string }
> = {
  brand: { label: "Brand", all: "All brands" },
  service: { label: "Service", all: "All services" },
  city: { label: "City", all: "All cities" },
}

export function matchesFilters(audit: AuditNames, filters: Filters): boolean {
  return filterKeys.every(
    (key) => filters[key] === all || audit[key] === filters[key],
  )
}
