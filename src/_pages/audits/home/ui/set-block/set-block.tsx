import Link from "next/link"
import { routes } from "@/shared/config/routes"
import { formatDate } from "@/shared/lib/format-date"
import { ButtonLink } from "@/shared/ui/button"
import { Panel } from "@/shared/ui/panel"
import { VisuallyHidden } from "@/shared/ui/visually-hidden"
import { nextStep } from "../../config/next-step"
import styles from "./set-block.module.css"
import type { SetBlockProps } from "./set-block.types"

/** One question set: its name, its questions, and every city run with it. */
export function SetBlock({ block }: SetBlockProps) {
  const { set, name, rows } = block
  const approved = set.status === "approved"
  // Two sets approved on one day share a name; the change note tells them apart.
  const step = set.approval?.changeNote ?? nextStep[set.status]
  const headingId = `set-${set.id}-heading`

  return (
    <Panel>
      <article className={styles.block} aria-labelledby={headingId}>
        <div className={styles.head}>
          <div className={styles.name}>
            <h2 id={headingId} className={styles.title}>
              {name}
            </h2>
            {step && <p className={styles.note}>{step}</p>}
          </div>
          <ButtonLink href={routes.set(set.id)}>
            View questions<VisuallyHidden>: {name}</VisuallyHidden>
          </ButtonLink>
        </div>
        {rows.length > 0 ? (
          <ul className={styles.rows} aria-label={`Cities run with ${name}`}>
            {rows.map(({ city, ref, hasReport }) => (
              <li key={`${ref.city}/${ref.date}`} className={styles.row}>
                <span className={styles.city}>{city.name}</span>
                <span className={styles.date}>{formatDate(ref.date)}</span>
                {hasReport ? (
                  <Link href={routes.report(ref)}>
                    View report
                    <VisuallyHidden>
                      : {city.name}, {formatDate(ref.date)}
                    </VisuallyHidden>
                  </Link>
                ) : (
                  <Link href={routes.runScreen(set.id, ref.city)}>
                    View run
                    <VisuallyHidden>
                      : {city.name}, {formatDate(ref.date)}
                    </VisuallyHidden>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : (
          approved && <p className={styles.none}>Not run in any city yet.</p>
        )}
        {approved && (
          <p>
            <ButtonLink href={routes.addCity(set.id)}>
              <span aria-hidden="true">+&nbsp;</span>Add city
              <VisuallyHidden>: {name}</VisuallyHidden>
            </ButtonLink>
          </p>
        )}
      </article>
    </Panel>
  )
}
