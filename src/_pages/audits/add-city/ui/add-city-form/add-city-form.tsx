"use client"

import { useActionState, useState } from "react"
import { formatUsd } from "@/shared/lib/format-number"
import { ActionError } from "@/shared/ui/action-error"
import { Facts } from "@/shared/ui/facts"
import { FormSelect } from "@/shared/ui/form-field"
import { Panel } from "@/shared/ui/panel"
import { SubmitButton } from "@/shared/ui/submit-button"
import { addCityAndRun } from "../../api/add-city.action"
import styles from "./add-city-form.module.css"
import type { AddCityFormProps } from "./add-city-form.types"

/**
 * One step: pick the city, see the total cost, then one button that names
 * it adds the city and starts the run.
 */
export function AddCityForm({
  setId,
  cities,
  freeVolumeCodes,
  volumeUsd,
  runUsd,
}: AddCityFormProps) {
  const [failure, formAction] = useActionState(addCityAndRun, null)
  const [location, setLocation] = useState("")
  const picked = cities.find((city) => city.value === location) ?? null
  const free = picked !== null && freeVolumeCodes.includes(picked.value)
  const cityUsd = free ? 0 : volumeUsd
  const totalUsd = cityUsd + runUsd

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="setId" value={setId} />
      <FormSelect
        label="City"
        name="location"
        hint="UK cities only. Volumes are measured for the whole city."
        options={[{ value: "", label: "Choose a city" }, ...cities]}
        defaultValue=""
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
                  ? `${formatUsd(0)}: already saved, so they are reused.`
                  : `${formatUsd(volumeUsd)}: one DataForSEO call.`
                : `${formatUsd(0)} when already saved, else ${formatUsd(volumeUsd)} for one DataForSEO call.`,
            },
            {
              term: "Run",
              detail: `At most ${formatUsd(runUsd)}, web search fees included.`,
            },
            {
              term: "Total",
              detail: picked ? `About ${formatUsd(totalUsd)}.` : "Pick a city.",
            },
          ]}
        />
      </Panel>
      <p className={styles.note}>
        The button runs the key check first, then adds the city and starts the
        run. Nothing is paid for if the key check fails.
      </p>
      <div>
        <SubmitButton pendingLabel="Checking keys and adding the city...">
          {picked
            ? `Add ${picked.name} and run (~${formatUsd(totalUsd)})`
            : "Add city and run"}
        </SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
