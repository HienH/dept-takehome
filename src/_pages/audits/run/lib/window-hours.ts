import { runWindow } from "@/shared/config"

/** The weekday run window from config, "10:00 to 16:00". */
export function windowHours(): string {
  const hour = (value: number) => `${String(value).padStart(2, "0")}:00`
  return `${hour(runWindow.startHour)} to ${hour(runWindow.endHour)}`
}
