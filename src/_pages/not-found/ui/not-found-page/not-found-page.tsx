import Link from "next/link"
import { routes } from "@/shared/config/routes"
import styles from "./not-found-page.module.css"

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <h1>Page not found</h1>
      <p>
        There is no saved report or page at this address.{" "}
        <Link href={routes.reports()}>See every saved report</Link>.
      </p>
    </div>
  )
}
