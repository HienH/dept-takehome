import styles from "./spinner.module.css"

/** A spinning ring in the text colour, for something in progress. Decorative: say what is happening in text too. */
export function Spinner() {
  return <span className={styles.spinner} aria-hidden="true" />
}
