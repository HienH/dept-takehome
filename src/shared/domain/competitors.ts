import { z } from "zod"
import { TurnUsageSchema } from "./answers"
import { normalise } from "./rules/brand-match"

/** Every business the labeller found, merged at chain level ("Boots"). */
export const CompetitorsFileSchema = z.object({
  chains: z.array(
    z.object({ name: z.string(), spellings: z.array(z.string()) }),
  ),
  mergeModel: z.string(),
  promptVersion: z.string(),
  usage: TurnUsageSchema,
})
export type CompetitorsFile = z.infer<typeof CompetitorsFileSchema>

/** The chain a business name belongs to; a name no chain lists stays as written. */
export function chainOf(
  name: string,
  chains: CompetitorsFile["chains"],
): string {
  const key = normalise(name)
  const chain = chains.find((candidate) =>
    candidate.spellings.some((spelling) => normalise(spelling) === key),
  )
  return chain?.name ?? name
}
