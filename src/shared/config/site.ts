/** The site name: the header link and the end of every page title. */
export const siteName = "AI booking audit"

/** "Saved reports - AI booking audit". */
export function pageTitle(title: string): string {
  return `${title} - ${siteName}`
}
