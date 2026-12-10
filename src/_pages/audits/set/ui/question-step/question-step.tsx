import { questionLimits } from "@/shared/config"
import { estimateHelperUsd } from "@/shared/config/pricing"
import { formatUsd } from "@/shared/lib/format-number"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import {
  saveGroupsAction,
  saveQuestionsAction,
  writeQuestionsAction,
} from "../../api/set-actions"
import { ownSlots, searchQuestionOf } from "../../model/set-form"
import { GroupList } from "../group-list"
import { GroupsForm } from "../groups-form"
import { QuestionsForm } from "../questions-form"
import type { StepProps } from "../step.types"
import { WriteQuestions } from "../write-questions"

/**
 * Checkpoint 2: the optional paid draft, the question editor, then the
 * groups (editable in a copy, where roles and must win may change).
 */
export function QuestionStep({ set, rows }: StepProps) {
  const asked = rows.filter(({ group }) => group.role !== "leave-out")
  const drafted = set.questions.some((q) => q.source === "search")

  return (
    <>
      <Section id="questions" title="Questions" level={2}>
        {!drafted && (
          <Panel>
            <WriteQuestions
              action={writeQuestionsAction.bind(null, set.id)}
              estimate={formatUsd(estimateHelperUsd("draft"))}
            />
          </Panel>
        )}
        <QuestionsForm
          rows={asked.map((row) => ({
            ...row,
            text: searchQuestionOf(set, row.group.id)?.text ?? "",
          }))}
          own={ownSlots(set, questionLimits.maxOwn)}
          action={saveQuestionsAction.bind(null, set.id)}
        />
      </Section>
      <Section id="groups" title="Search groups" level={2}>
        {set.basedOn ? (
          <>
            <p>Roles and must win can change in a copy; its searches cannot.</p>
            <GroupsForm
              rows={rows}
              action={saveGroupsAction.bind(null, set.id)}
              submitLabel="Save groups"
            />
          </>
        ) : (
          <GroupList rows={rows} />
        )}
      </Section>
    </>
  )
}
