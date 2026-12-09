import type { Bookability } from "@/shared/domain"

/** What each API bookability score means, in the reader's words. */
export const bookabilityLabels: Record<Bookability | "n/a", string> = {
  2: "2: a direct link to booking",
  1: "1: a link to the brand's site, not to booking",
  0: "0: no link, or a phone number only",
  "n/a": "Not scored: the brand was not named",
}
