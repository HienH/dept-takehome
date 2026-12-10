import type { ActionFailure } from "@/shared/ui/action-error"
import type { CheckedAppKey } from "../config/apps"

export type YesNoAnswer = "yes" | "no" | "none"

/** One app's answers as the form holds them. */
export interface AppDraft {
  level3: YesNoAnswer
  level4: YesNoAnswer
  recordingUrl: string
  date: string
}

export type AppCheckDraft = Record<CheckedAppKey, AppDraft>

/** A failed save sends back what was entered, so the form shows it again. */
export interface AppCheckFormState {
  failure: ActionFailure
  draft: AppCheckDraft
}
