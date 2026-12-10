"use client"

import { Button } from "@/shared/ui/button"
import { useFormAction } from "../../lib/use-form-action"
import fields from "../field/field.module.css"
import { FormStatus } from "../form-status"
import type { CopySetProps } from "./copy-set.types"

/** "Edit as a new set": an approved set never changes, so edits go into a copy. */
export function CopySet({ action }: CopySetProps) {
  const { state, pending, onSubmit } = useFormAction(action)
  return (
    <form onSubmit={onSubmit} className={fields.field}>
      <FormStatus state={state} pending={pending} pendingText="Copying..." />
      <div className={fields.actions}>
        <Button type="submit" variant="secondary" disabled={pending}>
          Edit as a new set
        </Button>
      </div>
    </form>
  )
}
