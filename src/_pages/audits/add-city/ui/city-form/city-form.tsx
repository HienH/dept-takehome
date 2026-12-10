import Form from "next/form"
import { routes } from "@/shared/config/routes"
import { ActionError } from "@/shared/ui/action-error"
import { Button } from "@/shared/ui/button"
import { FormSelect } from "@/shared/ui/form-field"
import styles from "./city-form.module.css"
import type { CityFormProps } from "./city-form.types"

/** Step one, free: pick the city. Opens the cost check. */
export function CityForm({
  setId,
  cities,
  defaultLocation,
  problem,
}: CityFormProps) {
  return (
    <Form action={routes.addCity(setId)} className={styles.form}>
      <FormSelect
        label="City"
        name="location"
        hint="UK cities only. Volumes are measured for the whole city."
        options={[{ value: "", label: "Choose a city" }, ...cities]}
        defaultValue={defaultLocation}
        required
      />
      {problem && <ActionError failure={{ message: problem, output: null }} />}
      <div>
        <Button type="submit">Next: check the cost</Button>
      </div>
    </Form>
  )
}
