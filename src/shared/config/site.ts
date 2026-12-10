import { specsaversEyeTest } from "./audits/specsavers-eye-test"

/** "Specsavers AI booking audit": the header link and the end of every page title. */
export const siteName = `${specsaversEyeTest.brand} AI booking audit`

/** "Page not found - Specsavers AI booking audit". */
export function pageTitle(title: string): string {
  return `${title} - ${siteName}`
}
