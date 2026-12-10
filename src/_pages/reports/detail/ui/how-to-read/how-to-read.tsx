import { sections } from "../../config/sections"
import { run } from "@/shared/config"
import { WEIGHTED_MIN_VOLUME } from "@/shared/domain"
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
          its lowest figure, which means too small to measure. A question with
          fewer than {WEIGHTED_MIN_VOLUME} searches a month counts in the plain
          numbers but not in the weighted score.
        </li>
        <li>
          Each question is asked only {run.runsPerQuestion} times per AI, and AI
          answers change from one ask to the next, so every number here wobbles
          a little. If a rerun of this report moves a number by about 15 or
          more, that is a real change, not a wobble.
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
          &ldquo;Named&rdquo; means the AI listed you in its first answer.
          &ldquo;Picked&rdquo; means it chose you when we then asked &ldquo;
          {run.followUpText}&rdquo; Many customers never ask that, so
          &ldquo;named&rdquo; is what most of them see.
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
