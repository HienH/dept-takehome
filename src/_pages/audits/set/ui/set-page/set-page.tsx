import Link from "next/link"
import { routes } from "@/shared/config/routes"
import { auditName } from "@/entities/question-set"
import {
  loadFirstCity,
  loadFirstCityVolumes,
  loadSet,
  loadSetHeading,
} from "@/entities/question-set/index.server"
import { leftOutSearches } from "@/shared/domain"
import { requireLocal } from "@/shared/local"
import { Section } from "@/shared/ui/section"
import { saveGroupsAction } from "../../api/set-actions"
import { findSet } from "../../api/set-route"
import type { SetRouteProps } from "../../api/set-route.types"
import { ownQuestions, questionCards } from "../../model/question-cards"
import { readyWeightNote, searchVolumes } from "../../model/search-volumes"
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
  const heading = loadSetHeading(set)
  const step = {
    set,
    cards: questionCards(
      set,
      loadFirstCityVolumes(set),
      loadFirstCity(set)?.name ?? null,
    ),
    own: ownQuestions(set),
    leftOut: leftOutSearches(set),
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p>
          <Link href={routes.home()}>{auditName}</Link>
        </p>
        <div className={styles.name}>
          <h1 className={styles.title}>{heading.title}</h1>
          <p className={styles.origin}>{heading.origin}</p>
        </div>
        <SetLead set={set} original={original} />
      </header>
      {set.status === "draft" && (
        <Section id="groups" title="Search groups" level={2}>
          <GroupsForm
            rows={set.groups.map((group) => ({
              group,
              searches: searchVolumes(group, set.suggestions),
              readyNote: readyWeightNote(group, set.suggestions),
            }))}
            action={saveGroupsAction.bind(null, set.id)}
            submitLabel="Confirm groups and write questions"
          />
        </Section>
      )}
      {set.status === "groups-confirmed" && <QuestionStep {...step} />}
      {set.status === "approved" && <ApprovedSet {...step} />}
    </div>
  )
}
