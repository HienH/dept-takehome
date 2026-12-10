import { run as runConfig } from "../../shared/config"
import { EngineIdSchema } from "../../shared/domain"
import type {
  KeywordsFile,
  LabelFile,
  MetricsFile,
  RawTurnFile,
  RunManifest,
  RunRef,
} from "../../shared/domain"

/** `report.json`: what was scanned, when, how, and what it cost. */
export function buildManifest(input: {
  ref: RunRef
  raws: RawTurnFile[]
  labels: LabelFile[]
  runsPerQuestion: number
  questionCount: number
  keywords: KeywordsFile
  metrics: MetricsFile
}): RunManifest {
  const { cost, collected } = input.metrics
  const keywordsUsd = input.keywords.usage.dataForSeoUsd
  return {
    runRef: input.ref,
    answeredBetween: answeredBetween(input.raws),
    engines: engines(input.raws),
    runsPerQuestion: input.runsPerQuestion,
    questionCount: input.questionCount,
    fx: input.keywords.fx,
    callCap: runConfig.callCap,
    labellers: labellers(input.labels),
    collected,
    costs: {
      keywordsUsd,
      testedUsd: cost.testedUsd,
      helperUsd: cost.helperUsd,
      totalUsd: keywordsUsd + cost.testedUsd + cost.helperUsd,
    },
  }
}

/** First and last saved answer, UK time; null before anything was saved. */
function answeredBetween(raws: RawTurnFile[]): RunManifest["answeredBetween"] {
  const times = raws
    .map((raw) => raw.ukDateTime)
    .sort((a, b) => Date.parse(a) - Date.parse(b))
  const firstUk = times.at(0)
  const lastUk = times.at(-1)
  return firstUk && lastUk ? { firstUk, lastUk } : null
}

/**
 * Each engine that answered, with the model id and the exact location payload
 * sent, as saved on its first turn 1 reply. Both are fixed for a run.
 */
function engines(raws: RawTurnFile[]): RunManifest["engines"] {
  return EngineIdSchema.options.flatMap((engine) => {
    const first = raws.find((raw) => raw.engine === engine && raw.turn === 1)
    if (!first) return []
    return [
      {
        engine,
        modelId: first.reply.modelId,
        locationSent: first.reply.locationSent,
      },
    ]
  })
}

/** Each labelling model and prompt version on the run's labels, once. */
function labellers(labels: LabelFile[]): RunManifest["labellers"] {
  const seen = new Map<string, RunManifest["labellers"][number]>()
  for (const { labellerModel, promptVersion } of labels) {
    seen.set(`${labellerModel} ${promptVersion}`, {
      modelId: labellerModel,
      promptVersion,
    })
  }
  return [...seen.values()]
}
