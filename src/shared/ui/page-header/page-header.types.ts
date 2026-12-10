export interface PageHeaderProps {
  title: string
  /** One or two sentences under the title. */
  lead?: string
  /** The page one level up, shown above the title. */
  back: { href: string; label: string }
}
