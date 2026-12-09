import { sections } from "../../config/sections"
import type { MetricsFile, Question, Stability } from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { engineNames } from "../../config/engine-names"
import styles from "./per-question.module.css"
import type { PerQuestionProps } from "./per-question.types"

type EngineResult = MetricsFile["perQuestion"][number]["engines"][number]

const stabilityNames: Record<Stability, string> = {
  always: "Always",
  unstable: "Unstable",
  never: "Never",
}

const roleNames: Record<Question["role"], string> = {
  weighted: "Weighted",
  counted: "Counted",
  separate: "Separate",
}

/** For each question and model: was the brand named in every run, some or none. */
export function PerQuestion({ questions, perQuestion }: PerQuestionProps) {
  const engines = perQuestion[0]?.engines.map(({ engine }) => engine) ?? []

  return (
    <Section {...sections.perQuestion}>
      <p>
        Was the brand named in every run of a question (always), in some
        (unstable) or in none (never)?
      </p>
      <p>
        Weighted questions have 50 or more searches a month and count towards
        every figure. Counted questions have fewer, or were written by us, and
        count in the plain figures only. Separate questions mix booking with
        other needs, so they are reported on their own.
      </p>
      <DataTable caption="Brand named, by question and model">
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col">Monthly searches</th>
            <th scope="col">Role</th>
            {engines.map((engine) => (
              <th key={engine} scope="col">
                {engineNames[engine]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {perQuestion.map((row) => {
            const question = questions.find(({ id }) => id === row.questionId)
            return (
              <tr key={row.questionId}>
                <th scope="row">
                  <span className={styles.question}>
                    {question?.text ?? row.questionId}
                  </span>
                  {question?.mustWin && (
                    <span className={styles.mustWin}> Must win</span>
                  )}
                </th>
                <td className={styles.volume}>
                  {question ? formatVolume(question) : "No data"}
                </td>
                <td>{roleNames[row.role]}</td>
                {row.engines.map((result) => (
                  <td key={result.engine} className={styles.stability}>
                    {formatStability(result)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </DataTable>
    </Section>
  )
}

function formatVolume(question: Question): string {
  if (question.source === "ours") return "Written by us, no search volume"
  if (question.volume === null) return "No data"
  const volume = formatWhole(question.volume)
  return question.lowConfidence ? `${volume}, too small to measure` : volume
}

function formatStability({ stability, named }: EngineResult): string {
  if (stability === null) return "No runs counted"
  return `${stabilityNames[stability]}, ${named.count} of ${named.total}`
}
