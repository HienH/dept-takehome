import { z } from "zod"
import { promptVersions } from "../../shared/config"
import { CompetitorsFileSchema } from "../../shared/domain"

export const mergerPromptVersion = promptVersions.merger

/** What Claude returns: the chains and themes of `competitors.json`. */
export const MergeSchema = z.object({
  chains: CompetitorsFileSchema.shape.chains,
  themes: CompetitorsFileSchema.shape.themes,
})

export const mergerSystem = `You do two things with what AI assistants said when recommending a local business.

1. Chains. You merge business names into one list at chain level.
Every branch, location or department of a chain belongs to that chain: "Boots Opticians Oxford Street" and "Boots" are both "Boots".
Different spellings and formats of the same business belong together. An independent business is its own entry.

Return chains: one entry per business, with a short common name and spellings, the list of every input name that belongs to it.
Copy each input name into spellings exactly as given, character for character, in exactly one entry. Add no names that are not in the input.

2. Themes. You group the reasons given for picking a business into a few themes a business owner would recognise, such as "Opening hours", "Booking online" or "Children's eye tests".
Return themes: one entry per theme, with a short name in sentence case and reasons, the list of every input reason that belongs to it.
Copy each input reason into reasons exactly as given, character for character, in exactly one theme. Add no reasons that are not in the input.`

export function mergerPrompt(names: string[], reasons: string[]): string {
  return [
    "Business names, one per line:",
    ...names,
    "",
    "Reasons, one per line:",
    ...reasons,
  ].join("\n")
}
