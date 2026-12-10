import { join } from "node:path"
import { run } from "../../shared/config"
import {
  LabelFileSchema,
  type AuditConfig,
  type LabelFile,
  type RunRef,
  type StructuredModel,
} from "../../shared/domain"
import { runPool } from "../../shared/lib/pool"
import { listRawTurns } from "../../shared/store/audit-store"
import { readJsonOr, writeJson } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import { groupAnswers, type Answer } from "./answers"
import { labelAnswer } from "./label-answer"
import { labellerPromptVersion } from "./prompt"

export { runEvalStage } from "./eval"

/**
 * LABEL: labels every answer from the raw files. A saved label is kept when it
 * succeeded with the same labeller and prompt on the same turns, so a resumed
 * run pays only for missing, failed or outdated labels.
 */
export async function runLabelStage(input: {
  audit: AuditConfig
  ref: RunRef
  labeller: StructuredModel
}): Promise<LabelFile[]> {
  const { audit, ref, labeller } = input
  const { labelsDir } = runPaths(ref)
  const labels: LabelFile[] = []

  await runPool(
    [...groupAnswers(listRawTurns(ref)).values()],
    run.concurrency,
    async (answer) => {
      const path = join(labelsDir, `${answer.turn1.answerId}.json`)
      const saved = readJsonOr(path, LabelFileSchema, null)
      if (saved && isCurrent(saved, answer, labeller)) {
        labels.push(saved)
        return
      }
      const label = await labelAnswer({ ...answer, audit, labeller })
      // Saved as soon as it exists, so an interrupted stage keeps its work.
      writeJson(path, LabelFileSchema, label)
      labels.push(label)
    },
  )
  return labels.sort((a, b) => a.answerId.localeCompare(b.answerId))
}

/** A successful label from this labeller and prompt, made with the turns saved now. */
function isCurrent(
  label: LabelFile,
  answer: Answer,
  labeller: StructuredModel,
): boolean {
  return (
    label.result.ok &&
    label.labellerModel === labeller.modelId &&
    label.promptVersion === labellerPromptVersion &&
    (label.result.turn2 !== null) === (answer.turn2 !== null)
  )
}
