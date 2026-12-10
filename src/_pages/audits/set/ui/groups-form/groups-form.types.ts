import type { SetGroup } from "@/shared/domain"
import type { FormAction } from "../../lib/use-form-action"

export interface GroupRow {
  group: SetGroup
  /** The group's searches as one line, with volumes where known. */
  searches: string
}

export interface GroupsFormProps {
  rows: GroupRow[]
  action: FormAction
  submitLabel: string
}

export interface GroupFieldsProps {
  row: GroupRow
}
