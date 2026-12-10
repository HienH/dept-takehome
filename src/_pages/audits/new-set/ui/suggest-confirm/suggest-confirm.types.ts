export interface SuggestConfirmProps {
  location: string
  seeds: string[]
  estimateUsd: number
  /** Back to step one with these values filled in. */
  changeHref: string
}
