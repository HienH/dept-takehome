import type { SelectOption } from "@/shared/ui/select-field"

export interface SeedFormProps {
  cities: SelectOption[]
  defaultLocation: string
  defaultSeeds: string
  /** What was wrong with the last try, shown above the button. */
  problem: string | null
}
