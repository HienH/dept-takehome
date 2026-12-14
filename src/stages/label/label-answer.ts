import { promptVersions } from "../../shared/config"
import {
  AccountRefused,
  AiLabelSchema,
  citesBrandDomain,
  extractUrls,
  mentionsBrand,
  noUsage,
  scoreBookabilityFromUrls,
  type AiLabel,
  type AuditConfig,
  type LabelFile,
  type RawTurnFile,
  type StructuredModel,
  type Turn1Label,
  type Turn2Label,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { ukNow } from "../../shared/lib/uk-time"
import { labellerPrompt, labellerSystem } from "./prompt"

/** Labels one answer with code and Claude, each blind to the other. */
export async function labelAnswer(input: {
  turn1: RawTurnFile
  turn2: RawTurnFile | null
  audit: AuditConfig
  labeller: StructuredModel
}): Promise<LabelFile> {
  const { turn1, turn2, audit, labeller } = input
  const file = {
    answerId: turn1.answerId,
    labellerModel: labeller.modelId,
    promptVersion: promptVersions.labeller,
    labelledAt: ukNow().iso,
  }

  try {
    // An invalid reply throws inside the provider, so it is retried, never saved.
    const { value, usage } = await withRetry(() =>
      labeller.generate({
        system: labellerSystem,
        prompt: labellerPrompt({ turn1, turn2, audit }),
        schema: AiLabelSchema,
        name: "answer_label",
      }),
    )
    return {
      ...file,
      usage,
      result: {
        ok: true,
        turn1: labelTurn1(turn1, value, audit),
        turn2: turn2 ? labelTurn2(value, audit) : null,
      },
    }
  } catch (error) {
    // Every other answer would be refused too, so the stage stops.
    if (error instanceof AccountRefused) throw error
    const message = error instanceof Error ? error.message : String(error)
    return { ...file, usage: noUsage, result: { ok: false, error: message } }
  }
}

/** Code checks the brand and its links; Claude supplies businesses and claims. */
function labelTurn1(
  turn1: RawTurnFile,
  ai: AiLabel,
  audit: AuditConfig,
): Turn1Label {
  const { text, citations } = turn1.reply
  const brandNamedCode = mentionsBrand(text, audit.brandSpellings)
  return {
    brandNamedCode,
    brandNamedAi: ai.brandNamed,
    brandCitedCode: citesBrandDomain(citations, audit.brandDomains),
    needsHandCheck: brandNamedCode !== ai.brandNamed,
    businesses: ai.businesses,
    // An unresolved Gemini citation keeps its redirect URL, so it never
    // scores here; its brand domain still shows in brandCitedCode.
    bookabilityFromUrls: scoreBookabilityFromUrls({
      urls: [
        ...citations.map((citation) => citation.url),
        ...extractUrls(text),
      ],
      brandDomains: audit.brandDomains,
      bookingUrlPatterns: audit.bookingUrlPatterns,
    }),
    claims: ai.claims.map((claim) => ({
      ...claim,
      aboutBrand: mentionsBrand(claim.business, audit.brandSpellings),
    })),
  }
}

/** Claude extracts the pick; code decides whether it is the brand (SPEC decision 8). */
function labelTurn2(ai: AiLabel, audit: AuditConfig): Turn2Label {
  return {
    pick: ai.pick,
    pickIsBrand: mentionsBrand(ai.pick, audit.brandSpellings),
    reasons: ai.reasons,
  }
}
