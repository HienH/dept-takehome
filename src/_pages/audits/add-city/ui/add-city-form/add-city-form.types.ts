import type { CityChoice } from "../../model/city-choices"

export interface AddCityFormProps {
  setId: string
  cities: CityChoice[]
  /** Location codes whose volumes cost nothing: saved, or in a saved reply. */
  freeVolumeCodes: string[]
  /** One DataForSEO volume call, for any other city. */
  volumeUsd: number
  /** The worst case for the run. */
  runUsd: number
}
