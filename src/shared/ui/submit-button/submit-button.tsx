"use client"

import { useFormStatus } from "react-dom"
import { Button } from "../button"
import { LoadingOverlay } from "../loading-overlay"
import type { SubmitButtonProps } from "./submit-button.types"

/**
 * A form's submit button. While the action runs it is disabled and the page
 * loader shows what is happening.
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
        {children}
      </Button>
      {busy && <LoadingOverlay message={pendingLabel} />}
    </>
  )
}
