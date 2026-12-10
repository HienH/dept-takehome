import Link from "next/link"
import styles from "./button.module.css"
import type { ButtonLinkProps, ButtonProps } from "./button.types"

/** A button; `type` defaults to "button", so only a deliberate submit submits. */
export function Button({
  variant = "primary",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]} ${className ?? ""}`}
      {...props}
    />
  )
}

/** A link to another page that looks like a button. */
export function ButtonLink({
  variant = "secondary",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`${styles.button} ${styles[variant]} ${className ?? ""}`}
      {...props}
    />
  )
}
