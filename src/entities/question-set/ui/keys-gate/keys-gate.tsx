import type { ReactNode } from "react"
import { keysFailure } from "@/shared/local"
import { ActionError } from "@/shared/ui/action-error"
import styles from "./keys-gate.module.css"

/**
 * The forms of a local screen, off while the key check `npm run local` ran at
 * start has failed: one disabled fieldset greys out every control inside.
 */
export function KeysGate({ children }: { children: ReactNode }) {
  const failure = keysFailure()
  if (failure === null) return children
  return (
    <>
      <ActionError
        failure={{
          message: `${failure} Fix .env.local, then restart npm run local. Until then every button here is off.`,
          output: null,
        }}
      />
      <fieldset disabled className={styles.off}>
        {children}
      </fieldset>
    </>
  )
}
