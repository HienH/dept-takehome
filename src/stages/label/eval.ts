import { existsSync } from "node:fs"
import { run } from "../../shared/config"
import {
  AnswerKeyFileSchema,
  CompetitorsFileSchema,
  EvalResultSchema,
  normalise,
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

  const result: EvalResult = {
    brandNamed: rate(scored, ({ entry, label }) => namedMatches(entry, label)),
    pick: rate(scored, ({ entry, label }) => pickMatches(entry, label, chains)),
    bookability: rate(scored, ({ entry, label }) =>
      bookabilityMatches(entry, label),
    ),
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
 * The labeller's own "named": the value code and Claude agree on. Undefined
 * when the label failed or the two disagree, which would wait for a hand check.
 */
function finalNamed(label: LabelFile): boolean | undefined {
  if (!label.result.ok || label.result.turn1.needsHandCheck) return undefined
  return label.result.turn1.brandNamedCode
}

function namedMatches(entry: KeyEntry, label: LabelFile): boolean {
  return finalNamed(label) === entry.brandNamed
}

/** "n/a" applies when the final "named" is false, and matches only "n/a". */
function bookabilityMatches(entry: KeyEntry, label: LabelFile): boolean {
  const named = finalNamed(label)
  if (named === undefined || !label.result.ok) return false
  const labelled = named ? label.result.turn1.bookabilityFromUrls : "n/a"
  return labelled === entry.bookability
}

/** Picks are compared after the chain merge (SPEC decision 12). */
function pickMatches(
  entry: KeyEntry,
  label: LabelFile,
  chains: Chains,
): boolean {
  if (!label.result.ok || !label.result.turn2) return false
  return (
    chainOf(label.result.turn2.pick, chains) === chainOf(entry.pick, chains)
  )
}

/** The normalised chain a name belongs to; a name no chain lists stands alone. */
function chainOf(name: string, chains: Chains): string {
  const key = normalise(name)
  const chain = chains.find((candidate) =>
    candidate.spellings.some((spelling) => normalise(spelling) === key),
  )
  return chain ? normalise(chain.name) : key
}

function rate<T>(items: T[], matches: (item: T) => boolean): Rate {
  const count = items.filter(matches).length
  const total = items.length
  return { count, total, share: total === 0 ? null : count / total }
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
