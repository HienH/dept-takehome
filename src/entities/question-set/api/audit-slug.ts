import { specsaversEyeTest } from "@/shared/config"
import { auditSlugOf } from "@/shared/domain"

/** The local screens work on the one configured brand and service. */
export const auditSlug = auditSlugOf(specsaversEyeTest)
