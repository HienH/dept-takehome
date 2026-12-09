import {
  CompetitorsFileSchema,
  normalise,
  type CompetitorsFile,
  type LabelFile,
  type RunRef,
  type StructuredModel,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { listLabels } from "../../shared/store/audit-store"
import { writeJson } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import {
  MergeSchema,
  mergerPrompt,
  mergerPromptVersion,
  mergerSystem,
} from "./prompt"

/** Merges every business the labeller found at chain level. */
export async function runCompetitorsStage(input: {
  ref: RunRef
  merger: StructuredModel
}): Promise<CompetitorsFile> {
  const { ref, merger } = input
  const labels = listLabels(ref)
  if (labels.length === 0) {
    throw new Error("No labels found. Run label before competitors.")
  }
  const names = businessNames(labels)
  if (names.length === 0) {
    throw new Error(`No businesses found in ${labels.length} labels.`)
  }

  // A merge that loses, repeats or invents a name is rejected and retried.
  const { value, usage } = await withRetry(async () => {
    const reply = await merger.generate({
      system: mergerSystem,
      prompt: mergerPrompt(names),
      schema: MergeSchema,
      name: "competitor_chains",
    })
    checkEveryNameOnce(reply.value.chains, names)
    return reply
  })

  const competitors: CompetitorsFile = {
    chains: value.chains,
    mergeModel: merger.modelId,
    promptVersion: mergerPromptVersion,
    usage,
  }
  writeJson(runPaths(ref).competitors, CompetitorsFileSchema, competitors)
  return competitors
}

/** Every business named in turn 1 and every turn 2 pick, each spelling once. */
function businessNames(labels: LabelFile[]): string[] {
  const names = labels.flatMap(({ result }) => {
    if (!result.ok) return []
    const pick = result.turn2?.pick
    return pick && normalise(pick) !== "none"
      ? [...result.turn1.businesses, pick]
      : result.turn1.businesses
  })
  return [...new Set(names)].sort()
}

function checkEveryNameOnce(
  chains: CompetitorsFile["chains"],
  names: string[],
): void {
  const spellings = chains.flatMap((chain) => chain.spellings).sort()
  if (spellings.join("\n") !== names.join("\n")) {
    throw new Error(
      "The merge must list every business name exactly once, as given.",
    )
  }
}
