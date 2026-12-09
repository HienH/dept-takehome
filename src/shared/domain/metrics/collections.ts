import type { Question } from "../questions"

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

/** Runs grouped by question, in first-seen order. */
export function byQuestion<Run extends { question: Question }>(
  runs: Run[],
): { question: Question; runs: Run[] }[] {
  const groups = new Map<string, { question: Question; runs: Run[] }>()
  for (const run of runs) {
    const group = groups.get(run.question.id)
    if (group) group.runs.push(run)
    else groups.set(run.question.id, { question: run.question, runs: [run] })
  }
  return [...groups.values()]
}
