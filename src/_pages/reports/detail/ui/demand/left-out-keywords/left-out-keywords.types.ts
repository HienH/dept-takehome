import type { KeywordsFile, QuestionsFile } from "@/shared/domain"

export interface LeftOutKeywordsProps {
  /** Not ready to book, with the reason. */
  leftOut: KeywordsFile["leftOut"]
  /** Left out because they name a business. */
  flaggedKeywords: QuestionsFile["flaggedKeywords"]
}
