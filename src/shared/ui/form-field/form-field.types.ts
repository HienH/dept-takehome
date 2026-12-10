import type { SelectOption } from "../select-field"

interface FieldProps {
  label: string
  /** Read by screen readers only, where a heading above already names the field. */
  labelHidden?: boolean
  /** The form field name the server action reads. */
  name: string
  /** One line under the label, read with the field. */
  hint?: string
  /** Ids of other text that describes the field too, such as a hint shared by several fields. */
  describedBy?: string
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
  /** A controlled select: pass with `onChange`, instead of `defaultValue`. */
  value?: string
  onChange?: (value: string) => void
}

export interface CheckboxFieldProps {
  label: string
  name: string
  checked: boolean
  onChange: (checked: boolean) => void
}
