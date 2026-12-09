import styles from "./sample-banner.module.css"

/** Shown at the top of every sample report, so nobody reads it as a real scan. */
export function SampleBanner() {
  return (
    <div role="note" className={styles.banner}>
      <p>
        <strong className={styles.lead}>Sample data.</strong> These answers were
        generated offline by fake models about fictional businesses. Not a real
        scan.
      </p>
    </div>
  )
}
