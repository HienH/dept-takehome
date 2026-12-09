export {
  ReportPage as default,
  generateMetadata,
  generateStaticParams,
} from "@/_pages/reports/detail"

// Next.js reads route config statically, so it cannot be re-exported.
export const dynamicParams = true
