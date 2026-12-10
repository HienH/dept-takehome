export interface AddCityConfirmProps {
  setId: string
  location: string
  /** Zero when saved volumes are reused. */
  estimateUsd: number
  /** The cost of fetching volumes again, offered only when they are saved. */
  refreshUsd: number | null
  /** Back to step one with this city picked. */
  changeHref: string
}
