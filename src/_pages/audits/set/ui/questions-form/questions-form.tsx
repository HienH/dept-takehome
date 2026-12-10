"use client"

import { useId } from "react"
import { ActionResult } from "@/shared/ui/action-result"
import { Button } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { TextField } from "@/shared/ui/form-field"
import { VisuallyHidden } from "@/shared/ui/visually-hidden"
import { fieldName } from "../../model/field-names"
import { useFormAction } from "../../lib/use-form-action"
import { GroupCard } from "../group-card"
import { LeftOut } from "../left-out"
import { OwnQuestions } from "../own-questions"
import styles from "./questions-form.module.css"
import type { QuestionsFormProps } from "./questions-form.types"

/** Checkpoint 2: a question and must win per group, the searches left out, our own questions and an optional note; save or approve. */
export function QuestionsForm({
  cards,
  own,
  takenIds,
  maxOwn,
  leftOut,
  action,
}: QuestionsFormProps) {
  const { state, pending, submitted, onSubmit } = useFormAction(action)
  const id = useId()
  const cityHint = `${id}-city`

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <p id={cityHint} className={styles.hint}>
        Write <code>{"{city}"}</code> where the city goes. A question never
        names a business.
      </p>
      <ul className={styles.cards}>
        {cards.map((card) => (
          <GroupCard
            key={card.groupId}
            title={card.title}
            facts={card.facts}
            searches={card.searches}
            mustWin={
              <label className={styles.mustWin}>
                <input
                  type="checkbox"
                  name={fieldName.mustWin(card.groupId)}
                  defaultChecked={card.mustWin}
                />
                Must win<VisuallyHidden> for {card.title}</VisuallyHidden>
              </label>
            }
          >
            <TextField
              label={`Question for ${card.title}`}
              labelHidden
              name={fieldName.searchQuestion(card.groupId)}
              describedBy={cityHint}
              defaultValue={card.question}
              rows={2}
            />
          </GroupCard>
        ))}
      </ul>
      <LeftOut searches={leftOut} />
      <OwnQuestions
        saved={own}
        takenIds={takenIds}
        max={maxOwn}
        describedBy={cityHint}
      />
      <ActionResult
        pendingText={
          !pending
            ? null
            : submitted === "approve"
              ? "Running the analysis..."
              : "Saving..."
        }
        failure={state.failure}
        message={state.message}
      />
      <FormActions>
        <Button
          type="submit"
          name={fieldName.intent}
          value="approve"
          disabled={pending}
        >
          Approve and start run
        </Button>
        <Button
          type="submit"
          variant="secondary"
          name={fieldName.intent}
          value="save"
          disabled={pending}
        >
          Save draft
        </Button>
      </FormActions>
    </form>
  )
}
