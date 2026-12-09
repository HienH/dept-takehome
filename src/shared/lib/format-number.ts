const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 })

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

/** 6260.4 becomes "6,260". */
export function formatWhole(value: number): string {
  return whole.format(value)
}

/** 1.5 becomes "£1.50". */
export function formatGbp(value: number): string {
  return gbp.format(value)
}
