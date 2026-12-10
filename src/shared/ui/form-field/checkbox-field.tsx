import styles from "./form-field.module.css"
import type { CheckboxFieldProps } from "./form-field.types"

/** A labelled checkbox whose whole row is the tap target. */
export function CheckboxField({
  label,
  name,
  checked,
  onChange,
}: CheckboxFieldProps) {
  return (
    <label className={styles.check}>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  )
}
