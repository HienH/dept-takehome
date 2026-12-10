import { dataForSeo } from "@/shared/config"
import { estimateHelperUsd } from "@/shared/config/pricing"

/** One DataForSEO suggestions call, then one Claude call that groups them. */
export const suggestEstimate = {
  dataForSeoUsd: dataForSeo.ideasPerCallUsd,
  groupingUsd: estimateHelperUsd("group"),
  totalUsd: dataForSeo.ideasPerCallUsd + estimateHelperUsd("group"),
}
