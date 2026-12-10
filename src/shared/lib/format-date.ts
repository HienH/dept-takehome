import { runWindow } from "../config"

/** Every date-time in a run is shown in the run's own timezone (UK time). */
const timeZone = runWindow.timezone

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  day: "numeric",
  month: "long",
  year: "numeric",
})

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/**
 * A calendar date has no timezone, so "2026-12-09" is read and shown as UTC
 * and always stays 9 December, whatever the run's timezone.
 */
const calendarFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
})

/** "2026-12-09" becomes "9 December 2026", never split across lines. */
export function formatDate(isoDate: string): string {
  return keepTogether(calendarFormat.format(new Date(`${isoDate}T00:00:00Z`)))
}

/** The run-timezone day of a date-time: "9 December 2026", never split. */
export function formatDayOf(isoDateTime: string): string {
  return keepTogether(dayFormat.format(new Date(isoDateTime)))
}

/** Non-breaking spaces, so a date never wraps between day and month. */
function keepTogether(text: string): string {
  return text.replaceAll(" ", "\u00a0")
}

/** The run-timezone time of a date-time: "10:04". */
export function formatTime(isoDateTime: string): string {
  return timeFormat.format(new Date(isoDateTime))
}

/** "9 December 2026 at 10:04", in the run's timezone. */
export function formatDateTime(isoDateTime: string): string {
  return `${formatDayOf(isoDateTime)} at ${formatTime(isoDateTime)}`
}
