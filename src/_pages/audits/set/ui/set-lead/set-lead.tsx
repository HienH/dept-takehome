import Link from "next/link"
import { specsaversEyeTest } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { setTitle } from "../../api/set-route"
import type { SetLeadProps } from "./set-lead.types"

/** One line under the set's name: where it is in its life, and what it was copied from. */
export function SetLead({ set, original }: SetLeadProps) {
  const brand = specsaversEyeTest.brand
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
        <p>
          Checkpoint 1 of 2: confirm each group&rsquo;s role, and which groups
          are must win. The questions come next.
        </p>
      )
    case "groups-confirmed":
      return (
        <>
          <p>
            Check the questions, then tick <strong>Must win</strong> on the ones{" "}
            {brand} is expected to win: it offers exactly what the customer asks
            for, so it should be the obvious answer
            {example && <> (for example &ldquo;{example}&rdquo;)</>}. Losing one
            of these is a clear miss, not a close call, so the report puts them
            first, and when an AI leaves {brand} out, it is asked why.
          </p>
          <p>Approve to lock the questions, then add a city and run.{copied}</p>
        </>
      )
    case "approved":
      return (
        <p>
          Locked: every city runs exactly these questions. To change them, edit
          them as a new set.{copied}
        </p>
      )
  }
}
