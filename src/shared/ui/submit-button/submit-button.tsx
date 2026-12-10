"use client"

import { useFormStatus } from "react-dom"
import { Button } from "../button"
import { VisuallyHidden } from "../visually-hidden"
import type { SubmitButtonProps } from "./submit-button.types"

/**
 * A form's submit button that says what is happening while the action runs.
 * It is disabled meanwhile, so the live region tells screen readers too.
 */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  name,
  value,
}: SubmitButtonProps) {
  const { pending, data } = useFormStatus()
  // With two named buttons in one form, only the one pressed says it is busy.
  const busy = pending && (name === undefined || data?.get(name) === value)
  return (
    <>
      <Button
        type="submit"
        variant={variant}
        name={name}
        value={value}
        disabled={pending}
      >
        {busy ? pendingLabel : children}
      </Button>
      <VisuallyHidden role="status">{busy ? pendingLabel : ""}</VisuallyHidden>
    </>
  )
}
