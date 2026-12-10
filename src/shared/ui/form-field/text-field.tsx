import { useId } from "react"
import styles from "./form-field.module.css"
import type { TextFieldProps } from "./form-field.types"

/** A labelled text input, or a textarea when given `rows`, for a plain form post. */
export function TextField({
  label,
  name,
  hint,
  required,
  type = "text",
  defaultValue,
  rows,
}: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const control = {
    id,
    name,
    required,
    defaultValue,
    className: styles.control,
    "aria-describedby": hint ? hintId : undefined,
  }
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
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
