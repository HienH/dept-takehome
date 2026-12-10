import type { Bookability } from "@/shared/domain"

/** What each API bookability score means: could the customer book from the answer? */
export const bookabilityLabels: Record<Bookability | "n/a", string> = {
  2: "Yes, in one click",
  1: "Only by finding it on the website",
  0: "No, no link or just a phone number",
  "n/a": "Not scored: the brand was not named",
}
