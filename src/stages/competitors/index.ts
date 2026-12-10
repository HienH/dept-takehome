import { promptVersions } from "../../shared/config"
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
import { MergeSchema, mergerPrompt, mergerSystem } from "./prompt"

/** Merges every business the labeller found at chain level and groups the pick reasons into themes. */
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
  const reasons = pickReasons(labels)

  // A merge that loses, repeats or invents a name or reason is rejected and retried.
  const { value, usage } = await withRetry(async () => {
    const reply = await merger.generate({
      system: mergerSystem,
      prompt: mergerPrompt(names, reasons),
      schema: MergeSchema,
      name: "competitor_chains",
    })
    checkEveryOnce(
      reply.value.chains.flatMap((chain) => chain.spellings),
      names,
      "business name",
    )
    checkEveryOnce(
      reply.value.themes.flatMap((theme) => theme.reasons),
      reasons,
      "reason",
    )
    return reply
  })

  const competitors: CompetitorsFile = {
    chains: value.chains,
    themes: value.themes,
    mergeModel: merger.modelId,
    promptVersion: promptVersions.merger,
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

/** Every reason a turn 2 answer gave for its pick, each once. */
function pickReasons(labels: LabelFile[]): string[] {
  const reasons = labels.flatMap(({ result }) =>
    result.ok ? (result.turn2?.reasons ?? []) : [],
  )
  return [...new Set(reasons)].sort()
}

function checkEveryOnce(returned: string[], given: string[], what: string) {
  if (returned.toSorted().join("\n") !== given.join("\n")) {
    throw new Error(`The merge must list every ${what} exactly once, as given.`)
  }
}
