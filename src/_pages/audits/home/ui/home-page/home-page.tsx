import { loadHome } from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { requireLocal } from "@/shared/local"
import { ButtonLink } from "@/shared/ui/button"
import { Panel } from "@/shared/ui/panel"
import { SetBlock } from "../set-block"
import styles from "./home-page.module.css"

/**
 * The local audit home: one block per question set, newest first, each with
 * the cities run with it. Results stay in each report.
 */
export function HomePage() {
  requireLocal()
  const blocks = loadHome()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Question sets</h1>
        <p>
          A question set is the searches and questions an audit asks. Run an
          approved set in a city to get a report.
        </p>
      </header>
      {blocks.length > 0 ? (
        <ol className={styles.blocks}>
          {blocks.map((block) => (
            <li key={block.set.id}>
              <SetBlock block={block} />
            </li>
          ))}
        </ol>
      ) : (
        <Panel>
          <p>No question sets yet. Start one below.</p>
        </Panel>
      )}
      <p>
        <ButtonLink href={routes.newSet()} variant="primary">
          New question set
        </ButtonLink>
      </p>
    </div>
  )
}
