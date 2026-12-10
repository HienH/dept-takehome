import Link from "next/link"
import { auditName } from "@/entities/question-set"
import { loadHome } from "@/entities/question-set/index.server"
import { listReports } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { isLocalAudits } from "@/shared/local"
import { ButtonLink } from "@/shared/ui/button"
import { Panel } from "@/shared/ui/panel"
import { HowItWorks } from "../how-it-works"
import { SetBlock } from "../set-block"
import styles from "./home-page.module.css"

/**
 * The home page: one block per question set, newest first, each with the
 * cities run with it. Hosted it is built once and read-only; the local audit
 * tool (`npm run local`) adds the questions, runs in progress and "Add
 * city". Results stay in each report.
 */
export function HomePage() {
  const local = isLocalAudits()
  // Hosted, a set still in the works has nothing to show.
  const blocks = loadHome().filter(
    ({ set }) => local || set.status === "approved",
  )
  const sample = listReports().find((report) => report.sample)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{auditName}</h1>
        <p className={styles.lead}>
          Who AI assistants recommend to people ready to book, city by city, and
          what to fix. Each question set is the searches and questions an audit
          asks; every city run with it gets its own report.
        </p>
      </header>
      <HowItWorks />
      {local && (
        <p>
          <ButtonLink href={routes.newSet()} variant="primary">
            <span aria-hidden="true">+&nbsp;</span>Start new city: data +
            questions
          </ButtonLink>
        </p>
      )}
      {blocks.length > 0 ? (
        <ol className={styles.blocks}>
          {blocks.map((block) => (
            <li key={block.set.id}>
              <SetBlock block={block} local={local} />
            </li>
          ))}
        </ol>
      ) : (
        <Panel>
          <p>
            {local
              ? "No question sets yet. Build one with npm run set-suggest; the README has the steps."
              : "No question sets approved yet."}
          </p>
        </Panel>
      )}
      {sample && (
        <p className={styles.sample}>
          <Link href={routes.report(sample.ref)}>
            Sample report (fictional data)
          </Link>
        </p>
      )}
    </div>
  )
}
