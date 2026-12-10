export interface SelectOption {
  value: string
  label: string
}

export interface SelectFieldProps {
  label: string
  /** The form field name, when the select sits in a form. */
  name?: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  /** For long option text, such as a question. */
  wide?: boolean
}
