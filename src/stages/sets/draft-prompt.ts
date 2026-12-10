import { z } from "zod"

/** What the set drafter returns: one "{city}" question per group. */
export const SetDraftSchema = z.object({
  questions: z.array(z.object({ groupId: z.string(), text: z.string() })),
})
export type SetDraft = z.infer<typeof SetDraftSchema>

export interface SetDraftGroup {
  id: string
  searches: string[]
}

const system = `You write the questions a real customer would type into an AI assistant when they are ready to book a local service. Each question is asked in several cities, so you write "{city}" where the city name goes.

Rules for every question:
- One question per keyword group, written from the group's searches.
- Plain, conversational English, one or two sentences, as a customer would write it.
- Write "{city}" where the city name goes, such as "Where can I book one in {city} this week?".
- Never name a business, brand, chain or website.
- Ask for somewhere to go or book, not for general information.`

/**
 * The drafter sees the service and the groups. Never the brand or a city. On
 * a redraft it also sees why its last draft was rejected; that reason names
 * the group and the rule broken, never the drafted text or a matched name.
 */
export function setDraftPrompt(input: {
  service: string
  groups: SetDraftGroup[]
  rejection: string | null
}): { system: string; prompt: string } {
  const groups = input.groups
    .map((g) => `- ${g.id}: ${g.searches.map((s) => `"${s}"`).join(", ")}`)
    .join("\n")
  const prompt = `Service: ${input.service}

Keyword groups (id: searches):
${groups}

Write one question for each group id above and return each with its group id.`
  if (input.rejection === null) return { system, prompt }
  return {
    system,
    prompt: `${prompt}

Your previous draft was rejected: ${input.rejection}
Fix that in this draft.`,
  }
}
