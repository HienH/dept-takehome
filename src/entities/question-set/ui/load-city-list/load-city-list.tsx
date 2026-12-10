"use client"

import { useActionState } from "react"
import { ActionError } from "@/shared/ui/action-error"
import { SubmitButton } from "@/shared/ui/submit-button"
import { loadCityList } from "../../api/load-city-list.action"
import styles from "./load-city-list.module.css"

/** Shown until the city list is saved: one free DataForSEO call fetches it. */
export function LoadCityList() {
  const [failure, formAction] = useActionState(loadCityList, null)
  return (
    <form action={formAction} className={styles.form}>
      <p>
        The city list comes from DataForSEO&apos;s list of UK locations. It is
        free and is saved, so this is needed only once.
      </p>
      <div>
        <SubmitButton pendingLabel="Loading the city list...">
          Load city list
        </SubmitButton>
      </div>
      {failure && <ActionError failure={failure} />}
    </form>
  )
}
