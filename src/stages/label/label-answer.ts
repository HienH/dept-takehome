import type {
  AuditConfig,
  LabelFile,
  RawTurnFile,
  StructuredModel,
} from "../../shared/domain"

/** Labels one answer with code and Claude, each blind to the other. */
export function labelAnswer(_input: {
  turn1: RawTurnFile
  turn2: RawTurnFile | null
  audit: AuditConfig
  labeller: StructuredModel
}): Promise<LabelFile> {
  throw new Error("not implemented")
}
