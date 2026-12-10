export {
  QuestionsPage as default,
  generateQuestionsMetadata as generateMetadata,
  generateStaticParams,
} from "@/_pages/reports/detail"

// Saved reports are built ahead; a report saved later (a local run that
// just finished) is read on its first visit, and an unknown path is a 404.
// Next.js reads route config statically, so it cannot be re-exported.
export const dynamicParams = true
