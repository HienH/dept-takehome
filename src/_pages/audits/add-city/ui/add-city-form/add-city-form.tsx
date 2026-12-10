"use client"

import { useActionState, useState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { Facts } from "@/shared/ui/facts"
import { FormSelect } from "@/shared/ui/form-field"
import { Panel } from "@/shared/ui/panel"
import { SubmitButton } from "@/shared/ui/submit-button"
import { addCity } from "../../api/add-city.action"
import styles from "./add-city-form.module.css"
import type { AddCityFormProps } from "./add-city-form.types"

/** Pick the city, then one button that names the cost of its volumes. */
export function AddCityForm({
  setId,
  cities,
  freeVolumeCodes,
  volumeUsd,
}: AddCityFormProps) {
  const [failure, formAction] = useActionState(addCity, null)
  const [location, setLocation] = useState("")
  const picked = cities.find((city) => city.value === location) ?? null
  const free = picked !== null && freeVolumeCodes.includes(picked.value)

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
      <Panel>
        <Facts
          items={[
            {
              term: "Search volumes",
              detail: picked
                ? free
                  ? `${formatUsd(0)}: saved, so they are reused.`
                  : `At most ${formatUsd(volumeUsd)}: one DataForSEO call.`
                : `${formatUsd(0)} when saved, else at most ${formatUsd(volumeUsd)} for one DataForSEO call.`,
            },
          ]}
        />
      </Panel>
      <div>
        <SubmitButton pendingLabel="Adding the city...">
          {picked
            ? free
              ? `Add ${picked.name} (${formatUsd(0)})`
              : `Add ${picked.name} (at most ${formatUsd(volumeUsd)})`
            : "Add the city"}
        </SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
