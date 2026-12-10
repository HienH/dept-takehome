import { useId } from "react"
import styles from "./select-field.module.css"
import type { SelectFieldProps } from "./select-field.types"

/** A labelled select. A wide field takes twice the room of its neighbours. */
export function SelectField({
  label,
  name,
  value,
  options,
  onChange,
  wide = false,
}: SelectFieldProps) {
  const id = useId()
  return (
    <div className={`${styles.field} ${wide ? styles.wide : ""}`}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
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
