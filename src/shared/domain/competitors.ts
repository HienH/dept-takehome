import { z } from "zod"
import { TurnUsageSchema } from "./answers"

/** Every business the labeller found, merged at chain level ("Boots"). */
export const CompetitorsFileSchema = z.object({
  chains: z.array(
    z.object({ name: z.string(), spellings: z.array(z.string()) }),
  ),
  mergeModel: z.string(),
  usage: TurnUsageSchema,
})
export type CompetitorsFile = z.infer<typeof CompetitorsFileSchema>
