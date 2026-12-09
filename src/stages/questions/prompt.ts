import { z } from "zod"

/** What the drafter returns: one question per group, most ready to book first. */
export const DraftSchema = z.object({
  questions: z.array(z.object({ groupId: z.string(), text: z.string() })),
})
export type Draft = z.infer<typeof DraftSchema>

export interface DraftGroup {
  id: string
  keywords: string[]
}

const system = `You write the questions a real customer would type into an AI assistant when they are ready to book a local service.

Rules for every question:
- One question per keyword group, written from the group's keywords.
- Plain, conversational English, one or two sentences, as a customer would write it.
- Name the city in the question.
- Never name a business, brand, chain or website.
- Ask for somewhere to go or book, not for general information.

Return the questions sorted by booking intent: the group whose searchers are most ready to book first.`

/**
 * The drafter sees the service, the city and the groups. Never the brand.
 * On a redraft it also sees why its last draft was rejected; that reason only
 * quotes the drafter's own words, so it cannot leak the brand.
 */
export function draftPrompt(input: {
  service: string
  city: string
  groups: DraftGroup[]
  rejection: string | null
}): { system: string; prompt: string } {
  const groups = input.groups
    .map((g) => `- ${g.id}: ${g.keywords.map((k) => `"${k}"`).join(", ")}`)
    .join("\n")
  const prompt = `Service: ${input.service}
City: ${input.city}

Keyword groups (id: keywords):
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
