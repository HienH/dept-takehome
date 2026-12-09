import type { AuditConfig } from "../audit"
import { mentionsBrand } from "./brand-match"

/** Names no keyword or question may contain: the brand spellings and known businesses. */
export function namesToKeepOut(audit: AuditConfig): string[] {
  return [...audit.brandSpellings, ...audit.knownBusinessNames]
}

/** Every name from `names` that appears in `text`. */
export function findBusinessNames(text: string, names: string[]): string[] {
  // The same whole-word matcher as the brand spellings.
  return names.filter((name) => mentionsBrand(text, [name]))
}

/** A question must never name a business: the brand or any known name. */
export function checkQuestionText(
  text: string,
  names: string[],
): { ok: boolean; matched: string[] } {
  const matched = findBusinessNames(text, names)
  return { ok: matched.length === 0, matched }
}
