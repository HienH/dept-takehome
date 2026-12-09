/** Every name from `names` that appears in `text`. */
export function findBusinessNames(_text: string, _names: string[]): string[] {
  throw new Error("not implemented")
}

/** A question must never name a business: the brand or any known name. */
export function checkQuestionText(
  _text: string,
  _names: string[],
): { ok: boolean; matched: string[] } {
  throw new Error("not implemented")
}
