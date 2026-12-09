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
import { writeJson } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import { groupAnswers } from "./answers"
import { labelAnswer } from "./label-answer"

export { runEvalStage } from "./eval"

/** LABEL: rebuilds every label from the raw files. */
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
      const label = await labelAnswer({ ...answer, audit, labeller })
      // Saved as soon as it exists, so an interrupted stage keeps its work.
      writeJson(
        join(labelsDir, `${label.answerId}.json`),
        LabelFileSchema,
        label,
      )
      labels.push(label)
    },
  )
  return labels.sort((a, b) => a.answerId.localeCompare(b.answerId))
}
