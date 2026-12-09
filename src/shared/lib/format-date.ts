const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

const ukDateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Europe/London",
})

/** "2026-12-09" becomes "9 December 2026". */
export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(`${isoDate}T00:00:00Z`))
}

/** "2026-12-09T10:04:00+00:00" becomes "9 December 2026 at 10:04", in UK time. */
export function formatUkDateTime(isoDateTime: string): string {
  return ukDateTimeFormat.format(new Date(isoDateTime))
}
