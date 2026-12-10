import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"

/** Checks against the committed sample report, through the built site. */

const widths = [320, 375, 1280]

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations).toEqual([])
}

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

/** Opens the sample report's questions tab from its audit tab, as a reader would. */
/** A tab in the report's tab bar, not a link elsewhere with the same words. */
function tab(page: Page, name: string) {
  return page
    .getByRole("navigation", { name: "Report views" })
    .getByRole("link", { name })
}

async function openQuestionsTab(page: Page) {
  await openSampleReport(page)
  await tab(page, "Questions").click()
  await expect(page).toHaveURL(/\/questions$/)
}

/** Opens the sample report from the home page, as a reader would. */
async function openSampleReport(page: Page) {
  await page.goto("/")
  await page
    .getByRole("link", { name: "Sample report (fictional data)" })
    .click()
  await expect(page).toHaveURL(/\/reports\//)
  await expect(
    page.getByRole("heading", { level: 1, name: /Clearsight Opticians/ }),
  ).toBeVisible()
}

for (const width of widths) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } })

    test("the home page explains the audit, links the sample report and passes axe", async ({
      page,
    }) => {
      await page.goto("/")
      await expect(page).toHaveTitle("AI booking audit")
      await expect(
        page.getByRole("heading", { level: 1, name: "Specsavers eye test" }),
      ).toBeVisible()
      const steps = page.locator("#how-it-works").getByRole("listitem")
      await expect(steps.first()).toBeHidden()
      await page.getByText("How it works").click()
      await expect(steps).toHaveCount(4)
      await expect(
        page.getByRole("link", { name: "Sample report (fictional data)" }),
      ).toBeVisible()
      // The hosted site is read-only: none of the local audit controls.
      await expect(page.getByRole("link", { name: /Add city/ })).toHaveCount(0)
      await expect(
        page.getByRole("link", { name: /View questions/ }),
      ).toHaveCount(0)
      await expectNoAxeViolations(page)
      await expectNoHorizontalScroll(page)
    })

    test("the report states the finding and passes axe", async ({ page }) => {
      await openSampleReport(page)
      await expect(page.getByRole("note")).toContainText("Sample data.")
      // \s and . match the non-breaking space and hyphen in the sentence.
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: /^Clearsight Opticians is left\s+out\s+of\s+\d+%\* of ready.to.book answers in London\.$/,
        }),
      ).toBeVisible()
      await expectNoAxeViolations(page)
      await expectNoHorizontalScroll(page)
    })
  })
}

test("the raw answer filter narrows the list and clears", async ({ page }) => {
  await openQuestionsTab(page)
  const answers = page.locator("#answers")
  const status = answers.getByRole("status")
  const total = await answers.locator("li > details").count()
  await expect(status).toHaveText(`Showing ${total} of ${total} results`)

  const toggle = answers.getByRole("button", { name: "Filter answers" })
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await expect(answers.getByLabel("Engine")).toBeHidden()
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  await answers.getByLabel("Engine").selectOption({ label: "ChatGPT" })
  const shown = answers.locator("li:not([hidden]) > details")
  await expect(status).not.toHaveText(`Showing ${total} of ${total} results`)
  const shownCount = await shown.count()
  expect(shownCount).toBeGreaterThan(0)
  expect(shownCount).toBeLessThan(total)
  await expect(status).toHaveText(`Showing ${shownCount} of ${total} results`)
  await expect(shown.getByText(/^Gemini, run/)).toHaveCount(0)

  await answers.getByRole("button", { name: "Clear filters" }).click()
  await expect(status).toHaveText(`Showing ${total} of ${total} results`)
})

test("a claim link on the audit tab opens its answer on the questions tab", async ({
  page,
}) => {
  await openSampleReport(page)
  const link = page.locator("#claims").getByRole("link").first()
  const href = (await link.getAttribute("href"))!
  const targetId = href.slice(href.indexOf("#") + 1)
  await link.click()
  await expect(page).toHaveURL(new RegExp(`/questions#${targetId}$`))
  const target = page.locator(`[id="${targetId}"]`)
  await expect(target).toHaveAttribute("open")
  await expect(target.getByRole("heading", { name: "Turn 2" })).toBeVisible()
  await expect(target).toBeInViewport()
})

test("a hash change to a filtered-out answer clears the filter and opens it", async ({
  page,
}) => {
  await openQuestionsTab(page)
  const answers = page.locator("#answers")
  const targetId = await answers
    .locator("li > details")
    .filter({ hasText: /^.*ChatGPT, run/ })
    .first()
    .getAttribute("id")
  await answers.getByRole("button", { name: "Filter answers" }).click()
  await answers.getByLabel("Engine").selectOption({ label: "Gemini" })
  const target = page.locator(`[id="${targetId}"]`)
  await expect(target).toBeHidden()

  await page.evaluate((id) => {
    window.location.hash = id
  }, targetId!)
  await expect(target).toHaveAttribute("open")
  await expect(target).toBeInViewport()
  await expect(answers.getByLabel("Engine")).toHaveValue("all")
})

test("an answer named in the URL opens on load", async ({ page }) => {
  await openQuestionsTab(page)
  const targetId = await page
    .locator("#answers li > details")
    .last()
    .getAttribute("id")
  await page.goto(`${page.url()}#${targetId}`)
  await page.reload()
  const target = page.locator(`[id="${targetId}"]`)
  await expect(target).toHaveAttribute("open")
  await expect(target).toBeInViewport()
})

test("a plan evidence link on the actions tab opens its answer on the questions tab", async ({
  page,
}) => {
  await openSampleReport(page)
  await tab(page, "Actions").click()
  await expect(page).toHaveURL(/\/actions$/)
  await expect(
    page.getByRole("heading", { level: 3, name: "Action plan" }),
  ).toBeVisible()
  await expectNoAxeViolations(page)

  const link = page.locator("#plan").getByRole("link").first()
  const href = (await link.getAttribute("href"))!
  const targetId = href.slice(href.indexOf("#") + 1)
  await link.click()
  await expect(page).toHaveURL(new RegExp(`/questions#${targetId}$`))
  const target = page.locator(`[id="${targetId}"]`)
  await expect(target).toHaveAttribute("open")
  await expect(target).toBeInViewport()
})

test("the questions tab shows every answer and passes axe", async ({
  page,
}) => {
  await openQuestionsTab(page)
  await expect(
    page.getByRole("heading", { level: 2, name: "Questions" }),
  ).toBeVisible()
  await expect(tab(page, "Questions")).toHaveAttribute("aria-current", "page")
  await expectNoAxeViolations(page)
  await expectNoHorizontalScroll(page)
})

test("the limits tab shows the limits and passes axe", async ({ page }) => {
  await openSampleReport(page)
  await page.getByRole("link", { name: "Limits" }).click()
  await expect(page).toHaveURL(/\/limits$/)
  await expect(
    page.getByRole("heading", { level: 2, name: "Limits and next steps" }),
  ).toBeVisible()
  await expect(page.getByRole("link", { name: "Limits" })).toHaveAttribute(
    "aria-current",
    "page",
  )
  await expectNoAxeViolations(page)
  await expectNoHorizontalScroll(page)
})

test("the scan details tab shows what was scanned and passes axe", async ({
  page,
}) => {
  await openSampleReport(page)
  await tab(page, "Scan details").click()
  await expect(page).toHaveURL(/\/scan$/)
  await expect(
    page.getByRole("heading", { level: 2, name: "What was scanned" }),
  ).toBeVisible()
  await expect(tab(page, "Scan details")).toHaveAttribute(
    "aria-current",
    "page",
  )
  await expectNoAxeViolations(page)
})

test("an unknown report path is a 404", async ({ page }) => {
  const response = await page.goto("/reports/no-such-audit/london/2026-12-09")
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { level: 1, name: "Page not found" }),
  ).toBeVisible()
})
