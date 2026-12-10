import Link from "next/link"
import { routes } from "@/shared/config/routes"
import { setTitle } from "../../api/set-route"
import type { SetLeadProps } from "./set-lead.types"

/** One line under the set's name: where it is in its life, and what it was copied from. */
export function SetLead({ set, original }: SetLeadProps) {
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
        <p>
          Checkpoint 2 of 2: write the questions, tick the must-win groups and
          approve. Approving locks the set; only an approved set can run.
          {copied}
        </p>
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
