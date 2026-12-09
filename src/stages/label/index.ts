import type {
  AuditConfig,
  RunRef,
  LabelFile,
  StructuredModel,
} from "../../shared/domain"

export { runEvalStage } from "./eval"

/** LABEL: rebuilds every label from the raw files. */
export function runLabelStage(_input: {
  audit: AuditConfig
  ref: RunRef
  labeller: StructuredModel
}): Promise<LabelFile[]> {
  throw new Error("not implemented")
}
