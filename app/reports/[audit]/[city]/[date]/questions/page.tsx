export {
  QuestionsPage as default,
  generateQuestionsMetadata as generateMetadata,
  generateStaticParams,
} from "@/_pages/reports/detail"

// Only saved reports exist: an unknown path is a 404, never a runtime file
// read. Next.js reads route config statically, so it cannot be re-exported.
export const dynamicParams = false
