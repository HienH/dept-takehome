import type { Metadata } from "next"
import { pageTitle } from "@/shared/config/site"

/**
 * The root layout's title template skips a page in its own segment, so this
 * page builds the full title itself.
 */
export const metadata: Metadata = {
  title: { absolute: pageTitle("Saved reports") },
}
