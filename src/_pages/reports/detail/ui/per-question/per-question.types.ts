import type { MetricsFile, Question } from "@/shared/domain"

export interface PerQuestionProps {
  questions: Question[]
  perQuestion: MetricsFile["perQuestion"]
}
