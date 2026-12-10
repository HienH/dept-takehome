const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 })

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
})

const usd = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "USD",
})

/** 6260.4 becomes "6,260". */
export function formatWhole(value: number): string {
  return whole.format(value)
}

/** 1.5 becomes "£1.50". */
export function formatGbp(value: number): string {
  return gbp.format(value)
}

const gbpRate = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 4,
})

/** An exchange rate: 0.76848 becomes "£0.7685". */
export function formatGbpRate(value: number): string {
  return gbpRate.format(value)
}

/** 1.5 becomes "US$1.50". */
export function formatUsd(value: number): string {
  return usd.format(value)
}

const about = new Intl.NumberFormat("en-GB", { maximumSignificantDigits: 2 })

const aboutGbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumSignificantDigits: 2,
})

/** An estimate to two significant figures: 4115 becomes "4,100". */
export function formatAbout(value: number): string {
  return about.format(value)
}

/** A pound estimate to two significant figures: 24051 becomes "£24,000". */
export function formatAboutGbp(value: number): string {
  return aboutGbp.format(value)
}
