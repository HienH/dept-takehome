import Link from "next/link"
import { run, specsaversEyeTest } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { setTitle } from "../../api/set-route"
import type { SetLeadProps } from "./set-lead.types"

/** One line under the set's name: where it is in its life, and what it was copied from. */
export function SetLead({ set, original }: SetLeadProps) {
  const brand = specsaversEyeTest.brand
  const whyMissed = run.mustWinFollowUpText.replaceAll("{brand}", brand)
  const example = set.groups.find((group) => group.mustWin)?.label
  const copied = original && (
    <>
      {" "}
      A copy of <Link href={routes.set(original.id)}>{setTitle(original)}</Link>
      .
    </>
  )
  switch (set.status) {
    case "draft":
      return (
        <>
          <p>
            Checkpoint 1 of 2: each group is searches that mean the same thing.
            Set its intent, which decides how it counts in the score:
          </p>
          <ul>
            <li>
              <strong>Ready to book</strong>: the searcher wants to book now. It
              becomes a question in the score, weighted by its monthly searches.
            </li>
            <li>
              <strong>Wider local demand</strong>: mixed intent, such as
              searches that also cover glasses. It becomes a question, reported
              on its own line and kept out of the score.
            </li>
            <li>
              <strong>Leave out</strong>: not asked, such as price research or
              another service. Say why.
            </li>
          </ul>
          <p>
            Open <strong>Searches</strong> to see what a group holds. Confirm
            the groups, then write and check the questions.
          </p>
        </>
      )
    case "groups-confirmed":
      return (
        <>
          <p>
            Tick <strong>Must win</strong> on questions {brand} should always be
            named for{example && <> (e.g. &ldquo;{example}&rdquo;)</>}. If an AI
            leaves {brand} out, the report flags it and the AI is asked &ldquo;
            {whyMissed}&rdquo;
          </p>
          <p>Approving locks the questions and starts the run.{copied}</p>
        </>
      )
    case "approved":
      return <p>Locked: every city runs exactly these questions.{copied}</p>
  }
}
