import Link from "next/link"
import styles from "./page-header.module.css"
import type { PageHeaderProps } from "./page-header.types"

/** A screen's title, with the way back above it and a short lead below. */
export function PageHeader({ title, lead, back }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <Link href={back.href} className={styles.back}>
        <span aria-hidden="true">&larr;</span>
        {back.label}
      </Link>
      <h1 className={styles.title}>{title}</h1>
      {lead && <p>{lead}</p>}
    </header>
  )
}
