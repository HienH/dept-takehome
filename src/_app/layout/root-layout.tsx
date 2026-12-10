import Link from "next/link"
import { routes } from "@/shared/config/routes"
import { siteName } from "@/shared/config/site"
import "../styles/globals.css"
import { inter, spaceGrotesk } from "./fonts"
import styles from "./root-layout.module.css"
import type { RootLayoutProps } from "./root-layout.types"

export function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en-GB" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body>
        <a href="#main" className={styles.skipLink}>
          Skip to content
        </a>
        <header className={styles.header}>
          <Link href={routes.reports()} className={styles.home}>
            {siteName}
          </Link>
        </header>
        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </body>
    </html>
  )
}
