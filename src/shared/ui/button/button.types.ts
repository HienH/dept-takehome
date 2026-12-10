import type { ComponentProps } from "react"
import type Link from "next/link"

/** "primary" for the one main action in a place, "secondary" for the rest. */
export type ButtonVariant = "primary" | "secondary"

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant
}

export interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant
}
