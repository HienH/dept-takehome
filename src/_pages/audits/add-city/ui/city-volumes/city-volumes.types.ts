import type { KeywordsFile, QuestionSetFile } from "@/shared/domain"

export interface CityVolumesProps {
  cityName: string
  set: QuestionSetFile
  volumes: KeywordsFile
}
