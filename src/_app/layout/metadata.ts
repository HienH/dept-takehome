import type { Metadata } from "next"
import { pageTitle, siteName } from "@/shared/config/site"

export const metadata: Metadata = {
  title: { default: siteName, template: pageTitle("%s") },
  description:
    "How often AI assistants recommend a brand to ready-to-book customers, who they pick instead, and why.",
}
