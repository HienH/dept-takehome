import { useId } from "react"
import { describedByIds } from "./described-by"
import styles from "./form-field.module.css"
import type { FormSelectProps } from "./form-field.types"

/**
 * A labelled select for a plain form post; the browser keeps its value.
 * A client form that shows what the pick changes holds it in `value`, with
 * `onChange`.
 */
export function FormSelect({
  label,
  name,
  hint,
  describedBy,
  required,
  options,
  defaultValue,
  value,
  onChange,
}: FormSelectProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const describing = describedByIds(hint ? hintId : null, describedBy)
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
      <select
        id={id}
        name={name}
        required={required}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange && ((event) => onChange(event.target.value))}
        className={styles.control}
        aria-describedby={describing}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
