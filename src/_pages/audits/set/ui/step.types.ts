import type { QuestionSetFile } from "@/shared/domain"
import type { GroupRow } from "./groups-form"

/** What each status view of the set page gets. */
export interface StepProps {
  set: QuestionSetFile
  rows: GroupRow[]
}
