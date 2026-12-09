import { Section } from "@/shared/ui/section"
import styles from "./full-product.module.css"

export function FullProduct() {
  return (
    <Section id="full-product" title="What a full product would add">
      <ul className={styles.list}>
        <li>A re-scan every month, to show the trend.</li>
        <li>A second city to compare against.</li>
        <li>Checks by neighbourhood, not only the whole city.</li>
        <li>More AI assistants.</li>
        <li>Automated checks of booking inside the real apps.</li>
        <li>The client&rsquo;s own data alongside the scan.</li>
      </ul>
    </Section>
  )
}
