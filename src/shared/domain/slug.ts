import type { BrandSettings } from "./audit"

/** "Eye Test" becomes "eye-test", safe as a folder name. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** The brand's audit folder: "Specsavers" and "eye test" become "specsavers-eye-test". */
export function auditSlugOf(brand: BrandSettings): string {
  return slugify(`${brand.brand} ${brand.service}`)
}
