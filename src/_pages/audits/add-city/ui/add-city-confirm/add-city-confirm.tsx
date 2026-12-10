"use client"

import Link from "next/link"
import { useActionState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { FormActions } from "@/shared/ui/form-actions"
import { SubmitButton } from "@/shared/ui/submit-button"
import { addCity } from "../../api/add-city.action"
import styles from "./add-city-confirm.module.css"
import type { AddCityConfirmProps } from "./add-city-confirm.types"

/** Step two: adding starts only from a button that names its cost. */
export function AddCityConfirm({
  setId,
  location,
  estimateUsd,
  refreshUsd,
  changeHref,
}: AddCityConfirmProps) {
  const [failure, formAction] = useActionState(addCity, null)
  const pending = "Adding the city..."
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="setId" value={setId} />
      <input type="hidden" name="location" value={location} />
      <FormActions>
        <SubmitButton name="volumes" value="reuse" pendingLabel={pending}>
          {estimateUsd === 0
            ? "Add the city, no cost"
            : `Add the city, about ${formatUsd(estimateUsd)}`}
        </SubmitButton>
        {refreshUsd !== null && (
          <SubmitButton
            name="volumes"
            value="refresh"
            variant="secondary"
            pendingLabel={pending}
          >
            Fetch volumes again, about {formatUsd(refreshUsd)}
          </SubmitButton>
        )}
        <Link href={changeHref}>Pick another city</Link>
      </FormActions>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
