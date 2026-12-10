import type { SelectOption } from "@/shared/ui/select-field"

export interface CityFormProps {
  setId: string
  cities: SelectOption[]
  defaultLocation: string
  /** What was wrong with the last try. */
  problem: string | null
}
