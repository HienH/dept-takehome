import styles from "./yes-no-field.module.css"
import type { YesNoAnswer } from "../../model/app-check-draft.types"
import type { YesNoFieldProps } from "./yes-no-field.types"

const answers: { value: YesNoAnswer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "none", label: "Not checked" },
]

/** One yes or no question as a radio group, with "Not checked" as the way out. */
export function YesNoField({ legend, name, defaultValue }: YesNoFieldProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.options}>
        {answers.map((answer) => (
          <label key={answer.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={answer.value}
              defaultChecked={answer.value === defaultValue}
            />
            {answer.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
