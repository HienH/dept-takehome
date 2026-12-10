"use client"

import { useActionState, useState } from "react"
import { ActionError } from "@/shared/ui/action-error"
import { FormSelect } from "@/shared/ui/form-field"
import { SubmitButton } from "@/shared/ui/submit-button"
import { addCity } from "../../api/add-city.action"
import styles from "./add-city-form.module.css"
import type { AddCityFormProps } from "./add-city-form.types"

/** Pick the city, then add it. */
export function AddCityForm({ setId, cities }: AddCityFormProps) {
  const [failure, formAction] = useActionState(addCity, null)
  const [location, setLocation] = useState("")

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="setId" value={setId} />
      <FormSelect
        label="City"
        name="location"
        hint="UK cities only. Volumes are measured for the whole city."
        options={[{ value: "", label: "Choose a city" }, ...cities]}
        value={location}
        onChange={setLocation}
        required
      />
      <div>
        <SubmitButton pendingLabel="Adding the city...">Add</SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
