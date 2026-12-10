import styles from "./facts.module.css"
import type { FactsProps } from "./facts.types"

/** Short labelled facts: term over value on a phone, side by side from tablet up. */
export function Facts({ items }: FactsProps) {
  return (
    <dl className={styles.facts}>
      {items.map(({ term, detail }) => (
        <div key={term} className={styles.row}>
          <dt>{term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  )
}
