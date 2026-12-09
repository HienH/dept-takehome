import type {
  AuditConfig,
  RunRef,
  EvalResult,
  StructuredModel,
} from "../../shared/domain"

/** Reruns `labelAnswer` against `answer-key.json` and writes `eval.json`. */
export function runEvalStage(_input: {
  audit: AuditConfig
  ref: RunRef
  labeller: StructuredModel
}): Promise<EvalResult> {
  throw new Error("not implemented")
}
