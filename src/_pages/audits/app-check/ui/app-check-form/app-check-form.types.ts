import type { RunRef } from "@/shared/domain"
import type { AppCheckDraft } from "../../model/app-check-draft.types"

export interface AppCheckFormProps {
  runRef: RunRef
  /** What is saved now, as answers. */
  saved: AppCheckDraft
}
