/** The same shape as a domain Rate, so a rate can be spread straight in. */
export interface CountProps {
  count: number
  total: number
  /** Null when total is 0; then no percentage is shown. */
  share: number | null
}
