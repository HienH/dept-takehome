import { createHash } from "node:crypto"
import { z } from "zod"
import { TurnUsageSchema } from "./answers"
import { QuestionSetRefSchema } from "./question-set"

/**
 * weighted: volume 50 or more, feeds weighted numbers and demand at risk.
 * counted: volume under 50 or written by us, plain numbers only.
 * separate: mixed intent, reported on its own line.
 */
export const QuestionRoleSchema = z.enum(["weighted", "counted", "separate"])
export type QuestionRole = z.infer<typeof QuestionRoleSchema>

export const QuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  groupId: z.string().nullable(),
  /** "ours" means written by us, no search volume. */
  source: z.enum(["search", "ours"]),
  role: QuestionRoleSchema,
  volume: z.number().int().nullable(),
  lowConfidence: z.boolean(),
  mustWin: z.boolean(),
})
export type Question = z.infer<typeof QuestionSchema>

export const QuestionsFileSchema = z.object({
  questions: z.array(QuestionSchema),
  /** Keywords left out because they contain a business name. */
  flaggedKeywords: z.array(
    z.object({ keyword: z.string(), matched: z.array(z.string()) }),
  ),
  approval: z
    .object({ hash: z.string(), approvedAt: z.iso.datetime({ offset: true }) })
    .nullable(),
  draftUsage: TurnUsageSchema.nullable(),
  drafterModel: z.string(),
  promptVersion: z.string(),
  /** The set these questions came from; absent before step 4. */
  questionSet: QuestionSetRefSchema.optional(),
})
export type QuestionsFile = z.infer<typeof QuestionsFileSchema>

/**
 * A stable hash of the questions, saved on approval (SPEC decision 14). It
 * covers, in a fixed order, every field that changes what a run asks or how it
 * counts, so any edit after approval changes the hash.
 */
export function hashQuestions(questions: Question[]): string {
  const fields = questions.map((q) => [
    q.id,
    q.text,
    q.groupId,
    q.source,
    q.role,
    q.volume,
    q.mustWin,
  ])
  return createHash("sha256").update(JSON.stringify(fields)).digest("hex")
}
