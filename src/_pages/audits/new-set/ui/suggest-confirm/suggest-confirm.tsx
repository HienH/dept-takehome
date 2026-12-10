"use client"

import Link from "next/link"
import { useActionState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { FormActions } from "@/shared/ui/form-actions"
import { SubmitButton } from "@/shared/ui/submit-button"
import { suggestSet } from "../../api/suggest-set.action"
import styles from "./suggest-confirm.module.css"
import type { SuggestConfirmProps } from "./suggest-confirm.types"

/** Step two: the paid call starts only from this button, which names its cost. */
export function SuggestConfirm({
  location,
  seeds,
  estimateUsd,
  changeHref,
}: SuggestConfirmProps) {
  const [failure, formAction] = useActionState(suggestSet, null)
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="location" value={location} />
      <input type="hidden" name="seeds" value={seeds.join("\n")} />
      <FormActions>
        <SubmitButton pendingLabel="Getting suggestions, this takes a minute...">
          Get suggestions, about {formatUsd(estimateUsd)}
        </SubmitButton>
        <Link href={changeHref}>Change the city or searches</Link>
      </FormActions>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
