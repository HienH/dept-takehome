import { sections } from "../../config/sections"
import { Section } from "@/shared/ui/section"
import styles from "./how-to-read.module.css"

export function HowToRead() {
  return (
    <Section {...sections.howToRead}>
      <ul className={styles.list}>
        <li>
          Google search volume stands in for what people ask AI assistants.
        </li>
        <li>
          Low volumes are less reliable. Google reports 10 searches a month as
          its lowest figure, which means too small to measure.
        </li>
        <li>
          Answers vary between runs, so a gap of less than about 15 points
          between two numbers means nothing.
        </li>
        <li>
          This is a snapshot. The same question can get a different answer next
          week.
        </li>
        <li>
          Search volumes are for the whole city. Searches for &ldquo;near
          me&rdquo; cannot be split by area.
        </li>
        <li>
          The pick rate comes from a follow-up question that a real customer may
          not ask.
        </li>
        <li>
          These answers come from the engines&rsquo; APIs, which approximate
          what people see in the consumer apps.
        </li>
        <li>
          Gemini had no location setting. The city named in the question was its
          only clue to where the customer is.
        </li>
      </ul>
    </Section>
  )
}
