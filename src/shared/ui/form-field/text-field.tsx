import { useId } from "react"
import { VisuallyHidden } from "../visually-hidden"
import { describedByIds } from "./described-by"
import styles from "./form-field.module.css"
import type { TextFieldProps } from "./form-field.types"

/** A labelled text input, or a textarea when given `rows`, for a plain form post. */
export function TextField({
  label,
  labelHidden,
  name,
  hint,
  describedBy,
  required,
  type = "text",
  defaultValue,
  rows,
}: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const describing = describedByIds(hint ? hintId : null, describedBy)
  const control = {
    id,
    name,
    required,
    defaultValue,
    className: styles.control,
    "aria-describedby": describing,
  }
  const labelElement = (
    <label htmlFor={id} className={styles.label}>
      {label}
    </label>
  )
  return (
    <div className={styles.field}>
      {labelHidden ? (
        <VisuallyHidden>{labelElement}</VisuallyHidden>
      ) : (
        labelElement
      )}
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {rows ? (
        <textarea rows={rows} {...control} />
      ) : (
        <input type={type} {...control} />
      )}
    </div>
  )
}
