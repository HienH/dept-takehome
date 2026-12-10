import type { DataForSeoLocation } from "@/shared/domain"

/** DataForSEO's location type for a city; the screens add cities only. */
export const cityType = "City"

/** The cities in the locations list, by name: "London, England" for London,England,United Kingdom. */
export function cityChoices(
  locations: DataForSeoLocation[],
): { value: string; label: string }[] {
  return locations
    .filter((location) => location.type === cityType)
    .map((location) => ({
      value: String(location.locationCode),
      label: withoutCountry(location.name),
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

/** "London,England,United Kingdom" becomes "London, England". */
function withoutCountry(name: string): string {
  const parts = name.split(",").map((part) => part.trim())
  return (parts.length > 1 ? parts.slice(0, -1) : parts).join(", ")
}
