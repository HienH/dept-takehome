import { sections } from "../../config/sections"
import { WEIGHTED_MIN_VOLUME } from "@/shared/domain"
import type { Question } from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"
import { formatPercent } from "@/shared/lib/format-percent"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import styles from "./questions-asked.module.css"
import type { QuestionsAskedProps } from "./questions-asked.types"

/**
 * Every question the scan asked: what it is, its searches, and how much it
 * counts. Every number comes from the saved run.
 */
export function QuestionsAsked({
  city,
  questions,
  weightedVolume,
}: QuestionsAskedProps) {
  const minimum = formatWhole(WEIGHTED_MIN_VOLUME)

  return (
    <Section {...sections.questionsAsked}>
      <p>
        We asked the AI each of these questions the way a customer in {city}{" "}
        would. Most come from real Google searches; the number beside each is
        how often it is searched a month. The finding gives two figures, and a
        question counts towards them in one of three ways:
      </p>
      <ul className={styles.rules}>
        <li>
          <strong>Weighted</strong> ({minimum} or more searches a month): counts
          in both figures. In the first figure every question counts the same.
          In the second, each question counts by its share of the{" "}
          {formatWhole(weightedVolume)} searches across weighted questions, so
          the most searched questions count most.
        </li>
        <li>
          <strong>First figure only</strong> (fewer than {minimum} searches, or
          written by us): too few searches to weight fairly, so it counts the
          same as every other question in the first figure and not in the
          second.
        </li>
        <li>
          <strong>Reported on its own</strong> (mixed intent): some people
          asking it are ready to book and others are only looking around, so it
          is left out of both figures.
        </li>
      </ul>
      <DataTable caption="The questions we asked and how much each counts">
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col">Searches a month</th>
            <th scope="col">Counts towards</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((question) => (
            <tr key={question.id}>
              <th scope="row">{question.text}</th>
              <td>{searches(question)}</td>
              <td>{countsTowards(question, weightedVolume)}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </Section>
  )
}

function searches(question: Question): string {
  if (question.source === "ours") return "Written by us, no search data"
  if (question.volume === null) return "No data"
  const volume = formatWhole(question.volume)
  return question.lowConfidence ? `${volume}, too small to measure` : volume
}

/** Which figures a question counts in, and its weight in the second. */
function countsTowards(question: Question, weightedVolume: number): string {
  if (question.role === "separate")
    return "Neither: mixed intent, reported on its own"
  if (question.role === "counted") return "The first figure only"
  if (question.volume === null || weightedVolume === 0) return "Both figures"
  const weight = formatPercent(question.volume / weightedVolume)
  return `Both figures, ${weight} of the weight in the second`
}
