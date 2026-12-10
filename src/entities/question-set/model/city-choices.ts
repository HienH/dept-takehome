import { cityType, type DataForSeoLocation } from "@/shared/domain"

/** One city to pick: its location code, "London, England" and "London". */
export interface CityChoice {
  value: string
  label: string
  name: string
}

/** The cities in the locations list, by name: "London, England" for London,England,United Kingdom. */
export function cityChoices(locations: DataForSeoLocation[]): CityChoice[] {
  return locations
    .filter((location) => location.type === cityType)
    .map((location) => {
      const parts = location.name.split(",").map((part) => part.trim())
      return {
        value: String(location.locationCode),
        // Without the country, which is always the UK.
        label: (parts.length > 1 ? parts.slice(0, -1) : parts).join(", "),
        name: parts[0] ?? location.name,
      }
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}
