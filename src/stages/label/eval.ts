import { existsSync } from "node:fs"
import { run } from "../../shared/config"
import {
  AnswerKeyFileSchema,
  CompetitorsFileSchema,
  chainOf,
  EvalResultSchema,
  normalise,
  rate,
  type AnswerKeyFile,
  type AuditConfig,
  type CompetitorsFile,
  type EvalResult,
  type LabelFile,
  type Rate,
  type RunRef,
  type StructuredModel,
} from "../../shared/domain"
import { runPool } from "../../shared/lib/pool"
import { ukNow } from "../../shared/lib/run-window"
import { listRawTurns } from "../../shared/store/audit-store"
import { readJson, writeJson } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import { groupAnswers } from "./answers"
import { labelAnswer } from "./label-answer"
import { labellerPromptVersion } from "./prompt"
import { addUsage, noUsage } from "./usage"

type KeyEntry = AnswerKeyFile[number]
type Chains = CompetitorsFile["chains"]
type Check = (entry: KeyEntry, label: LabelFile, chains: Chains) => boolean

/**
 * Reruns `labelAnswer` against `answer-key.json` and writes `eval.json`.
 * Returns null, with a message, when there is no answer key yet.
 */
export async function runEvalStage(input: {
  audit: AuditConfig
  ref: RunRef
  labeller: StructuredModel
}): Promise<EvalResult | null> {
  const { audit, ref, labeller } = input
  const paths = runPaths(ref)
  if (!existsSync(paths.answerKey)) {
    console.log(
      `No answer key at ${paths.answerKey}. Label answers by hand there, then run eval again.`,
    )
    return null
  }
  if (!existsSync(paths.competitors)) {
    throw new Error(
      `${paths.competitors} is missing. Run competitors before eval.`,
    )
  }
  const key = readJson(paths.answerKey, AnswerKeyFileSchema)
  const { chains } = readJson(paths.competitors, CompetitorsFileSchema)

  const answers = groupAnswers(listRawTurns(ref))
  const scored: { entry: KeyEntry; label: LabelFile }[] = []
  await runPool(key, run.concurrency, async (entry) => {
    const answer = answers.get(entry.answerId)
    if (!answer) {
      throw new Error(
        `answer-key.json lists ${entry.answerId}, which has no turn 1 raw file.`,
      )
    }
    scored.push({
      entry,
      label: await labelAnswer({ ...answer, audit, labeller }),
    })
  })

  const count = (matches: Check) =>
    scored.filter(({ entry, label }) => matches(entry, label, chains)).length
  const result: EvalResult = {
    brandNamed: rate(count(namedMatches), scored.length),
    pick: rate(count(pickMatches), scored.length),
    bookability: rate(count(bookabilityMatches), scored.length),
    labellerModel: labeller.modelId,
    promptVersion: labellerPromptVersion,
    ranAt: ukNow().iso,
    usage: scored.map(({ label }) => label.usage).reduce(addUsage, noUsage),
  }
  writeJson(paths.eval, EvalResultSchema, result)
  printResult(result)
  return result
}

/**
 * Each check scores the labeller's own answer (Claude's "named" and pick, the
 * code's bookability). A label that failed has no answer, so it misses.
 */
function namedMatches(entry: KeyEntry, label: LabelFile): boolean {
  return label.result.ok && label.result.turn1.brandNamedAi === entry.brandNamed
}

/** Picks are compared after the chain merge (SPEC decision 12). */
function pickMatches(
  entry: KeyEntry,
  label: LabelFile,
  chains: Chains,
): boolean {
  if (!label.result.ok || !label.result.turn2) return false
  const sameChain = (a: string, b: string) =>
    normalise(chainOf(a, chains)) === normalise(chainOf(b, chains))
  return sameChain(label.result.turn2.pick, entry.pick)
}

/** "n/a" when the labeller says the brand is not named; it matches only "n/a". */
function bookabilityMatches(entry: KeyEntry, label: LabelFile): boolean {
  if (!label.result.ok) return false
  const { brandNamedAi, bookabilityFromUrls } = label.result.turn1
  return (brandNamedAi ? bookabilityFromUrls : "n/a") === entry.bookability
}

function printResult(result: EvalResult): void {
  const line = (name: string, { count, total }: Rate) =>
    `  ${name}: ${count} of ${total} match`
  console.log(
    [
      `Eval (${result.labellerModel}, ${result.promptVersion}):`,
      line("brand named", result.brandNamed),
      line("pick", result.pick),
      line("bookability", result.bookability),
    ].join("\n"),
  )
}
