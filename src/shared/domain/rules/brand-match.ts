import type { Citation } from "../answers"

/** Lowercase and strip punctuation, so spellings match regardless of format. */
export function normalise(_text: string): string {
  throw new Error("not implemented")
}

/** "Named" means the brand is in the answer text (SPEC decision 5). */
export function mentionsBrand(_text: string, _spellings: string[]): boolean {
  throw new Error("not implemented")
}

/** A brand domain in the citations. Saved and shown, never counted as named. */
export function citesBrandDomain(
  _citations: Citation[],
  _domains: string[],
): boolean {
  throw new Error("not implemented")
}
