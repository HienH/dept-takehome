import { sections } from "../../config/sections"
import { Section } from "@/shared/ui/section"
import { groupBrandClaims } from "../../lib/brand-claims"
import type { CheckFactsProps } from "./check-facts.types"

/**
 * Points back to what the AI said about the brand on the audit tab, so each
 * fact gets checked. Comparing them with the brand's own facts is backlog.
 */
export function CheckFacts({ brand, answers, claimsHref }: CheckFactsProps) {
  const count = groupBrandClaims(answers).length

  return (
    <Section {...sections.checkFacts}>
      {count > 0 ? (
        <p>
          The AI told customers {count} {count === 1 ? "thing" : "things"} about{" "}
          {brand}&apos;s hours, prices and services. Check each one is right,
          and correct any that are wrong on your own pages and listings.{" "}
          <a href={claimsHref}>See what the AI said</a>
        </p>
      ) : (
        <p>
          The answers stated no hours, prices or services for {brand}, so there
          is nothing to check.
        </p>
      )}
    </Section>
  )
}
