import { ukTimeZone } from "../config"

const ukFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: ukTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset",
})

/** UK time now: ISO date-time and UK date (YYYY-MM-DD). */
export function ukNow(): { iso: string; date: string } {
  const parts = Object.fromEntries(
    ukFormat.formatToParts(new Date()).map((part) => [part.type, part.value]),
  )
  const date = `${parts.year}-${parts.month}-${parts.day}`
  const time = `${parts.hour}:${parts.minute}:${parts.second}`
  return { iso: `${date}T${time}${isoOffset(parts.timeZoneName)}`, date }
}

/** "GMT" in winter becomes "+00:00"; "GMT+01:00" in summer becomes "+01:00". */
function isoOffset(zoneName: string | undefined): string {
  return zoneName === "GMT" || !zoneName ? "+00:00" : zoneName.slice(3)
}
