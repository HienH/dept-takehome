import { runWindow } from "../config"

const ukFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: runWindow.timezone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset",
})

/** UK time now: ISO date-time, UK date (YYYY-MM-DD) and whether it is in the run window. */
export function ukNow(): { iso: string; date: string; inWindow: boolean } {
  const parts = Object.fromEntries(
    ukFormat.formatToParts(new Date()).map((part) => [part.type, part.value]),
  )
  const date = `${parts.year}-${parts.month}-${parts.day}`
  const time = `${parts.hour}:${parts.minute}:${parts.second}`
  return {
    iso: `${date}T${time}${isoOffset(parts.timeZoneName)}`,
    date,
    inWindow: isInWindow(date, Number(parts.hour)),
  }
}

/** "GMT" in winter becomes "+00:00"; "GMT+01:00" in summer becomes "+01:00". */
function isoOffset(zoneName: string | undefined): string {
  return zoneName === "GMT" || !zoneName ? "+00:00" : zoneName.slice(3)
}

function isInWindow(date: string, hour: number): boolean {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
  return (
    runWindow.days.includes(weekday) &&
    hour >= runWindow.startHour &&
    hour < runWindow.endHour
  )
}

/** The weekday run window from config, "10:00 to 16:00". */
export function runWindowHours(): string {
  const hour = (value: number) => `${String(value).padStart(2, "0")}:00`
  return `${hour(runWindow.startHour)} to ${hour(runWindow.endHour)}`
}
