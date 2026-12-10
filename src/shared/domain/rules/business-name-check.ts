import type { AuditConfig } from "../audit"
import { mentionsName } from "./brand-match"

/** Names no keyword or question may contain: the brand spellings and known businesses. */
export function namesToKeepOut(
  audit: Pick<AuditConfig, "brandSpellings" | "knownBusinessNames">,
): string[] {
  return [...audit.brandSpellings, ...audit.knownBusinessNames]
}

/** The reason saved for a search left out because it names a business. */
export function namesBusinessReason(matched: string[]): string {
  return `contains a business name: ${matched.join(", ")}`
}

/** Every name from `names` that appears in `text`. */
export function findBusinessNames(text: string, names: string[]): string[] {
  return names.filter((name) => mentionsName(text, [name]))
}
