import Form from "next/form"
import { dataForSeo } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { ActionError } from "@/shared/ui/action-error"
import { Button } from "@/shared/ui/button"
import { FormSelect, TextField } from "@/shared/ui/form-field"
import styles from "./seed-form.module.css"
import type { SeedFormProps } from "./seed-form.types"

/** Step one, free: the first city and the seed searches. Opens the cost check. */
export function SeedForm({
  cities,
  defaultLocation,
  defaultSeeds,
  problem,
}: SeedFormProps) {
  return (
    <Form action={routes.newSet()} className={styles.form}>
      <FormSelect
        label="First city"
        name="location"
        hint="Suggestions and their volumes are for this city. UK cities only."
        options={[{ value: "", label: "Choose a city" }, ...cities]}
        defaultValue={defaultLocation}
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
      {problem && <ActionError failure={{ message: problem, output: null }} />}
      <div>
        <Button type="submit">Next: check the cost</Button>
      </div>
    </Form>
  )
}
