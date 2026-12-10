import { Spinner } from "../spinner"
import styles from "./loading-overlay.module.css"

/**
 * The one loader for anything that takes a while: covers the page, so nothing
 * else can be pressed meanwhile, with a large spinner and what is happening.
 * A status region, so screen readers hear the message.
 */
export function LoadingOverlay({ message }: { message: string }) {
  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.card}>
        <span className={styles.spinner}>
          <Spinner />
        </span>
        <p className={styles.message}>{message}</p>
      </div>
    </div>
  )
}
