import { questionLimits } from "../../shared/config"
import {
  KeywordsFileSchema,
  QuestionsFileSchema,
  hashQuestions,
  namesToKeepOut,
  roleFor,
  type AuditConfig,
  type CityRef,
  type KeywordsFile,
  type Question,
  type QuestionsFile,
} from "../../shared/domain"
import { readJson, writeJson } from "../../shared/store/json-file"
import { cityPaths } from "../../shared/store/paths"
import { questionProblem } from "./draft"
import { searchQuestion } from "./search-question"

/**
 * Marks `questions.json` approved with a hash of its questions (SPEC decision
 * 14). Hand edits are checked first: the text as drafted questions are, and
 * the roles and volumes against keywords.json and the config.
 */
export function approveQuestions(input: {
  audit: AuditConfig
  ref: CityRef
}): QuestionsFile {
  const { audit, ref } = input
  const paths = cityPaths(ref)
  const file = readJson(paths.questions, QuestionsFileSchema)
  const keywords = readJson(paths.keywords, KeywordsFileSchema)
  const problems = approvalProblems(file.questions, audit, keywords)
  if (problems.length > 0) {
    throw new Error(
      `Cannot approve ${paths.questions}:\n- ${problems.join("\n- ")}`,
    )
  }
  const approved: QuestionsFile = {
    ...file,
    approval: {
      hash: hashQuestions(file.questions),
      approvedAt: new Date().toISOString(),
    },
  }
  writeJson(paths.questions, QuestionsFileSchema, approved)
  return approved
}

function approvalProblems(
  questions: Question[],
  audit: AuditConfig,
  keywords: KeywordsFile,
): string[] {
  const names = namesToKeepOut(audit)
  return [
    ...duplicateIds(questions),
    ...overLimit(questions, "search", questionLimits.maxFromSearch),
    ...overLimit(questions, "ours", questionLimits.maxOwn),
    ...questions.flatMap((q) => {
      const text = questionProblem(q.text, audit.city.name, names)
      return [
        ...(text === null ? [] : [text]),
        ...shapeProblems(q, audit, keywords),
      ]
    }),
  ]
}

function duplicateIds(questions: Question[]): string[] {
  const ids = questions.map((q) => q.id)
  const duplicates = new Set(ids.filter((id, i) => ids.indexOf(id) !== i))
  return [...duplicates].map((id) => `question id "${id}" is used twice`)
}

function overLimit(
  questions: Question[],
  source: Question["source"],
  max: number,
): string[] {
  const count = questions.filter((q) => q.source === source).length
  return count > max
    ? [`${count} "${source}" questions, at most ${max} allowed`]
    : []
}

/** Fields that must match what drafting would have saved. */
function shapeProblems(
  question: Question,
  audit: AuditConfig,
  keywords: KeywordsFile,
): string[] {
  const expected = expectedFields(question, audit, keywords)
  if (typeof expected === "string") return [expected]
  return (Object.keys(expected) as (keyof Question)[])
    .filter((field) => question[field] !== expected[field])
    .map(
      (field) =>
        `"${question.id}" has ${field} ${JSON.stringify(question[field])}, expected ${JSON.stringify(expected[field])}`,
    )
}

function expectedFields(
  question: Question,
  audit: AuditConfig,
  keywords: KeywordsFile,
): Partial<Question> | string {
  if (question.source === "ours") {
    // Written by us: no search volume and no group.
    return { groupId: null, volume: null, role: roleFor(null, "ours", false) }
  }
  const { groupId } = question
  if (groupId === null || !keywords.groups.some((g) => g.id === groupId)) {
    return `"${question.id}" has group ${JSON.stringify(groupId)}, which is not in keywords.json`
  }
  const { role, volume, lowConfidence, mustWin } = searchQuestion(
    audit,
    keywords,
    groupId,
    question.text,
  )
  return { role, volume, lowConfidence, mustWin }
}
