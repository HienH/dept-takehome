export { SetPage as default, generateMetadata } from "@/_pages/audits/set"

// Local only: read from disk on every request, never built ahead.
export const dynamic = "force-dynamic"
