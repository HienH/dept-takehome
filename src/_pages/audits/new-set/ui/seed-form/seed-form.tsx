"use client"

import { useActionState } from "react"
import { dataForSeo } from "@/shared/config"
import { ActionError } from "@/shared/ui/action-error"
import { FormSelect, TextField } from "@/shared/ui/form-field"
import { SubmitButton } from "@/shared/ui/submit-button"
import { suggestSet } from "../../api/suggest-set.action"
import styles from "./seed-form.module.css"
import type { SeedFormProps } from "./seed-form.types"

/** The city and the seed searches; the button gets the city's search data. */
export function SeedForm({ cities, defaultSeeds }: SeedFormProps) {
  const [failure, formAction] = useActionState(suggestSet, null)
  return (
    <form action={formAction} className={styles.form}>
      <FormSelect
        label="City"
        name="location"
        hint="Suggestions and their volumes are for this city. UK cities only."
        options={[{ value: "", label: "Choose a city" }, ...cities]}
        defaultValue=""
        required
      />
      <TextField
        label="Seed searches"
        name="seeds"
        hint={`One per line, up to ${dataForSeo.ideasMaxSeeds}. DataForSEO suggests related searches from these.`}
        defaultValue={defaultSeeds}
        rows={5}
        required
      />
      <div>
        <SubmitButton pendingLabel="Getting the search data, this takes a minute...">
          Get search data
        </SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
