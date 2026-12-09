import type {
  AuditConfig,
  CityRef,
  QuestionsFile,
  StructuredModel,
} from "../../shared/domain"

/** DRAFT: writes `questions.json` for the operator to review. */
export function runQuestionsStage(_input: {
  audit: AuditConfig
  ref: CityRef
  drafter: StructuredModel
}): Promise<QuestionsFile> {
  throw new Error("not implemented")
}

/** Marks `questions.json` approved with a hash of its questions. */
export function approveQuestions(_ref: CityRef): QuestionsFile {
  throw new Error("not implemented")
}
