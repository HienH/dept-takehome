import { promptVersions } from "../../shared/config"
import type { AuditConfig, RawTurnFile } from "../../shared/domain"

export const labellerPromptVersion = promptVersions.labeller

/** Claude is told the brand, never what the code found. */
export const labellerSystem = `You label answers that an AI assistant gave to a customer looking to book a local service.
You get one conversation: turn 1 is the customer's question and the assistant's answer, turn 2 is the follow-up "Which one should I pick, and why?" and its answer.

Return:
- businesses: every business the turn 1 answer names, in the order first named, each once, written as in the answer.
- brandNamed: true if the turn 1 answer names the brand given below, in any spelling.
- claims: every factual claim in the turn 1 answer about a business's opening hours, prices or services, quoted as written, with its kind ("hours", "price" or "service") and the business it is about, written as in the answer, or "none" if it is about no one business. These go to a human to verify; do not judge them.
- pick: the one business the turn 2 answer recommends, written as in the answer, or "none" if it does not pick one or there is no turn 2.
- reasons: the reasons the turn 2 answer gives for its pick, one short phrase each, or an empty list.

Label only what the answers say. Do not add businesses, claims or reasons from your own knowledge.`

export function labellerPrompt(input: {
  turn1: RawTurnFile
  turn2: RawTurnFile | null
  audit: AuditConfig
}): string {
  const { turn1, turn2, audit } = input
  return [
    `Brand: ${audit.brand}`,
    `Service: ${audit.service}`,
    `City: ${audit.city.name}`,
    "",
    "<turn1>",
    `Customer: ${turn1.prompt}`,
    `Assistant: ${turn1.reply.text}`,
    "</turn1>",
    "",
    turn2
      ? `<turn2>\nCustomer: ${turn2.prompt}\nAssistant: ${turn2.reply.text}\n</turn2>`
      : "<turn2>No turn 2 was collected.</turn2>",
  ].join("\n")
}
