import Link from "next/link"
import { routes } from "@/shared/config/routes"
import { auditName } from "@/entities/question-set"
import { loadSet } from "@/entities/question-set/index.server"
import { requireLocal } from "@/shared/local"
import { Section } from "@/shared/ui/section"
import { saveGroupsAction } from "../../api/set-actions"
import { findSet, setTitle } from "../../api/set-route"
import type { SetRouteProps } from "../../api/set-route.types"
import { searchSummary } from "../../model/search-summary"
import { ApprovedSet } from "../approved-set"
import { GroupsForm } from "../groups-form"
import { QuestionStep } from "../question-step"
import { SetLead } from "../set-lead"
import styles from "./set-page.module.css"

/**
 * One question set, by status: checkpoint 1 (confirm the groups), checkpoint 2
 * (write and approve the questions), or approved and read-only.
 */
export async function SetPage({ params }: SetRouteProps) {
  requireLocal()
  const set = findSet((await params).setId)
  // A missing original is reported when the copy is approved.
  const original = set.basedOn === null ? null : loadSet(set.basedOn)
  const rows = set.groups.map((group) => ({
    group,
    searches: searchSummary(group, set.suggestions),
  }))

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p>
          <Link href={routes.home()}>{auditName}</Link>
        </p>
        <h1 className={styles.title}>{setTitle(set)}</h1>
        <SetLead set={set} original={original} />
      </header>
      {set.status === "draft" && (
        <Section id="groups" title="Search groups" level={2}>
          <GroupsForm
            rows={rows}
            action={saveGroupsAction.bind(null, set.id)}
            submitLabel="Confirm groups"
          />
        </Section>
      )}
      {set.status === "groups-confirmed" && (
        <QuestionStep set={set} rows={rows} />
      )}
      {set.status === "approved" && <ApprovedSet set={set} rows={rows} />}
    </div>
  )
}
