import { sections } from "../../config/sections"
import { Section } from "@/shared/ui/section"
import styles from "./baseline.module.css"
import type { BaselineProps } from "./baseline.types"

const list = new Intl.ListFormat("en-GB", { type: "conjunction" })

/** "6 of 48 answers picked Clearsight; Northlight won 14, Harbour Vision won 9." */
export function Baseline({ audit, baseline }: BaselineProps) {
  const { picked, total, winners } = baseline
  const competitors =
    winners.length === 0
      ? "no other business was picked"
      : list.format(winners.map(({ name, count }) => `${name} won ${count}`))

  return (
    <Section {...sections.baseline}>
      <p className={styles.line}>
        {picked} of {total} answers picked {audit.brand}; {competitors}.
      </p>
    </Section>
  )
}
