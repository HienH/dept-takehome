import { formatDayOf } from "@/shared/lib/format-date"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { copyAsNewSetAction } from "../../api/set-actions"
import { CopySet } from "../copy-set"
import { GroupList } from "../group-list"
import { SetQuestions } from "../set-questions"
import type { StepProps } from "../step.types"
import styles from "./approved-set.module.css"

/** An approved set, read-only, with its approval and the way to change it. */
export function ApprovedSet({ set, rows }: StepProps) {
  const approval = set.approval
  return (
    <>
      {approval && (
        <Panel>
          <dl className={styles.facts}>
            <dt>Approved</dt>
            <dd>{formatDayOf(approval.approvedAt)}</dd>
            <dt>Changes</dt>
            <dd>{approval.changeNote ?? "The first set"}</dd>
            {approval.operatorNote && (
              <>
                <dt>Note</dt>
                <dd>{approval.operatorNote}</dd>
              </>
            )}
          </dl>
        </Panel>
      )}
      <Section id="questions" title="Questions" level={2}>
        <SetQuestions set={set} />
      </Section>
      <Section id="groups" title="Search groups" level={2}>
        <GroupList rows={rows} />
      </Section>
      <CopySet action={copyAsNewSetAction.bind(null, set.id)} />
    </>
  )
}
