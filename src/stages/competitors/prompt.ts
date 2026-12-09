import { z } from "zod"
import { promptVersions } from "../../shared/config"
import { CompetitorsFileSchema } from "../../shared/domain"

export const mergerPromptVersion = promptVersions.merger

/** What Claude returns: the chains part of `competitors.json`. */
export const MergeSchema = z.object({
  chains: CompetitorsFileSchema.shape.chains,
})

export const mergerSystem = `You merge business names found in AI assistant answers into one list at chain level.
Every branch, location or department of a chain belongs to that chain: "Boots Opticians Oxford Street" and "Boots" are both "Boots".
Different spellings and formats of the same business belong together. An independent business is its own entry.

Return chains: one entry per business, with a short common name and spellings, the list of every input name that belongs to it.
Copy each input name into spellings exactly as given, character for character, in exactly one entry. Add no names that are not in the input.`

export function mergerPrompt(names: string[]): string {
  return `Business names, one per line:\n${names.join("\n")}`
}
