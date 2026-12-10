import Link from "next/link"
import {
  currentStage,
  isRunDone,
  stageNames,
  type CityRun,
} from "@/entities/question-set"
import { routes } from "@/shared/config/routes"
import { formatDate } from "@/shared/lib/format-date"
import { ButtonLink } from "@/shared/ui/button"
import { Panel } from "@/shared/ui/panel"
import { VisuallyHidden } from "@/shared/ui/visually-hidden"
import { nextStep } from "../../config/next-step"
import styles from "./set-block.module.css"
import type { SetBlockProps } from "./set-block.types"

/**
 * One question set: its title and origin, and every city run with it. Hosted, only the
 * runs with a report; locally also the runs in progress or stopped, the
 * set's questions and, once its first city has run, "Add city".
 */
export function SetBlock({ block, local }: SetBlockProps) {
  const { set, name, heading } = block
  const approved = set.status === "approved"
  const rows = local
    ? block.rows
    : block.rows.filter(({ run }) => isRunDone(run))
  // Two sets approved on one day share a name; the change note tells them apart.
  const step = set.approval?.changeNote ?? nextStep[set.status]
  // Route 1, the same questions in another city, once the first city has run.
  const canAddCity =
    local &&
    approved &&
    block.rows.some(({ run }) => run.ref.city === set.firstCity)
  const headingId = `set-${set.id}-heading`

  return (
    <Panel>
      <article className={styles.block} aria-labelledby={headingId}>
        <div className={styles.head}>
          <div className={styles.name}>
            <h2 id={headingId} className={styles.title}>
              {heading.title}
            </h2>
            <p className={styles.note}>{heading.origin}</p>
            {step && <p className={styles.note}>{step}</p>}
          </div>
          {local && (
            <ButtonLink href={routes.set(set.id)}>
              View questions<VisuallyHidden>: {name}</VisuallyHidden>
            </ButtonLink>
          )}
        </div>
        {rows.length > 0 ? (
          <ul className={styles.rows} aria-label={`Cities run with ${name}`}>
            {rows.map(({ city, run }) => {
              const about = `: ${city.name}, ${formatDate(run.ref.date)}`
              return (
                <li
                  key={`${run.ref.city}/${run.ref.date}`}
                  className={styles.row}
                >
                  <span className={styles.city}>{city.name}</span>
                  <span className={styles.date}>
                    {formatDate(run.ref.date)}
                  </span>
                  {isRunDone(run) ? (
                    <Link href={routes.report(run.ref)}>
                      View report<VisuallyHidden>{about}</VisuallyHidden>
                    </Link>
                  ) : (
                    <>
                      <span className={styles.status}>{runState(run)}</span>
                      <Link href={routes.runScreen(set.id, run.ref.city)}>
                        View progress<VisuallyHidden>{about}</VisuallyHidden>
                      </Link>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          approved && <p className={styles.none}>Not run in any city yet.</p>
        )}
        {canAddCity && (
          <p>
            <ButtonLink href={routes.addCity(set.id)} variant="primary">
              <span aria-hidden="true">+&nbsp;</span>Add another city to compare
              <VisuallyHidden>: {name}</VisuallyHidden>
            </ButtonLink>
          </p>
        )}
      </article>
    </Panel>
  )
}

/** "Running: Label the answers 2/5" while the script is alive, "Starting" before its first progress, else "Failed". */
function runState({ status }: CityRun): string {
  if (!status.running) return "Failed"
  if (status.progress === null) return "Starting"
  const current = currentStage(status.progress)
  return current
    ? `Running: ${stageNames[current.stage]} ${current.number}/${current.total}`
    : "Running"
}
