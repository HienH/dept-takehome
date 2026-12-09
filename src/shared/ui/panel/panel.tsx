import styles from "./panel.module.css"
import type { PanelProps } from "./panel.types"

export function Panel({ variant = "plain", children }: PanelProps) {
  return <div className={`${styles.panel} ${styles[variant]}`}>{children}</div>
}
