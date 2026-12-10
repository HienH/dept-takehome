import { paths } from "../config"
import { RunRefSchema, type RunRef } from "../domain"
import { subfolders } from "./folders"
import { auditDir, cityPaths } from "./paths"

/**
 * Every run folder, `<audit>/<city>/<date>/`, of one audit or of all of them.
 * Only folders named as a date are runs: a city's `sets/` folder and the
 * audit's own `sets/` folder are skipped.
 */
export function listRunRefs(auditSlug?: string): RunRef[] {
  const auditSlugs =
    auditSlug === undefined ? subfolders(paths.auditsDir) : [auditSlug]
  return auditSlugs.flatMap((slug) =>
    subfolders(auditDir(slug)).flatMap((city) =>
      subfolders(cityPaths({ auditSlug: slug, city }).cityDir).flatMap(
        (date) => {
          const ref = RunRefSchema.safeParse({ auditSlug: slug, city, date })
          return ref.success ? [ref.data] : []
        },
      ),
    ),
  )
}
