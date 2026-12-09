import type {
  AuditConfig,
  AuditRef,
  LabelFile,
  StructuredModel,
} from "../../shared/domain"

export { runEvalStage } from "./eval"

/** LABEL: rebuilds every label from the raw files. */
export function runLabelStage(_input: {
  audit: AuditConfig
  ref: AuditRef
  labeller: StructuredModel
}): Promise<LabelFile[]> {
  throw new Error("not implemented")
}
