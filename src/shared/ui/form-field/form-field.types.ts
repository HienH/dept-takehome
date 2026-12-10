import type { SelectOption } from "../select-field"

interface FieldProps {
  label: string
  /** The form field name the server action reads. */
  name: string
  /** One line under the label, read with the field. */
  hint?: string
  required?: boolean
}

export interface TextFieldProps extends FieldProps {
  type?: "text" | "url" | "date"
  defaultValue?: string
  /** A textarea of this many rows instead of a one-line input. */
  rows?: number
}

export interface FormSelectProps extends FieldProps {
  options: SelectOption[]
  defaultValue?: string
}
