import { z } from "zod"
import { SetRoleSchema, type KeywordMetric } from "../../shared/domain"

/** What the grouper returns: every search it was sent, each in exactly one group. */
export const GroupingSchema = z.object({
  groups: z.array(
    z.object({
      label: z.string(),
      searches: z.array(z.string()),
      role: SetRoleSchema,
      leaveOutReason: z.string().nullable(),
      mustWin: z.boolean(),
      mustWinWhy: z.string().nullable(),
      flaggedNames: z.array(z.string()),
    }),
  ),
})
export type Grouping = z.infer<typeof GroupingSchema>
export type ReplyGroup = Grouping["groups"][number]

const system = `You sort Google searches for a local service into keyword groups for an audit of AI assistants. Each group later becomes one question a customer would ask an AI assistant.

Rules:
- Put every search you are given in exactly one group. Copy each search exactly as given. Add no searches.
- Group searches that a customer would ask as the same question. Label each group with its main search.
- Give each group a role:
  - "ready": the searcher is ready to book the service.
  - "wider": mixed intent; it also covers other products or services.
  - "leave-out": not worth asking, such as price or eligibility research, low booking intent, or a different service. Give the reason in leaveOutReason.
- A search that names a business, brand, chain or website goes in a "leave-out" group of its own. Put the names in flaggedNames and say so in leaveOutReason.
- Set mustWin on a "ready" or "wider" group that a large provider of the service should never be left out of, and say why in mustWinWhy. Most groups are not must win.
- Use null for leaveOutReason unless the role is "leave-out", and for mustWinWhy unless mustWin is true.`

/**
 * The grouper sees the service, the city and the searches with volume and CPC.
 * Never the brand: searches that name it are kept back by the caller. On a
 * retry it also sees why its last reply was rejected; that reason names groups
 * by position and quotes only searches it was sent, never its own labels,
 * invented searches or flagged names.
 */
export function groupPrompt(input: {
  service: string
  city: string
  searches: KeywordMetric[]
  rejection: string | null
}): { system: string; prompt: string } {
  const searches = input.searches
    .map(
      (s) =>
        `- "${s.keyword}": ${s.volume ?? "no data"} a month, CPC ${s.cpcUsd === null ? "no data" : `$${s.cpcUsd}`}`,
    )
    .join("\n")
  const prompt = `Service: ${input.service}
City: ${input.city}

Searches (monthly volume in the city, cost per click):
${searches}

Group every search above.`
  if (input.rejection === null) return { system, prompt }
  return {
    system,
    prompt: `${prompt}

Your previous reply was rejected: ${input.rejection}
Fix that in this reply.`,
  }
}
