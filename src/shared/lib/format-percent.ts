const percent = new Intl.NumberFormat("en-GB", {
  style: "percent",
  maximumFractionDigits: 0,
})

/** 0.645 becomes "65%". */
export function formatPercent(share: number): string {
  return percent.format(share)
}
