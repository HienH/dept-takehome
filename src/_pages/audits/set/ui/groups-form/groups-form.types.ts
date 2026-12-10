import type { SetGroup } from "@/shared/domain"
import type { FormAction } from "../../lib/use-form-action"
import type { SearchVolume } from "../../model/search-volumes"

export interface GroupRow {
  group: SetGroup
  /** The group's searches, biggest first, with volumes where known. */
  searches: SearchVolume[]
  /** What "Ready to book" does to the score, with this group's weight. */
  readyNote: string
}

export interface GroupsFormProps {
  rows: GroupRow[]
  action: FormAction
  submitLabel: string
}

export interface GroupFieldsProps {
  row: GroupRow
}
