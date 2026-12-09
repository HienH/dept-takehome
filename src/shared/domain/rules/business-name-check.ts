import { mentionsBrand } from "./brand-match"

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
