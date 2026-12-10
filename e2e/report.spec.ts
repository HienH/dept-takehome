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

/** Opens the first saved report from the list, as a reader would. */
async function openSampleReport(page: Page) {
  await page.goto("/")
  await page.getByRole("link", { name: /Clearsight Opticians/ }).click()
  await expect(page).toHaveURL(/\/reports\//)
  await expect(
    page.getByRole("heading", { level: 1, name: /Clearsight Opticians/ }),
  ).toBeVisible()
}

for (const width of widths) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } })

    test("the list page shows the saved report and passes axe", async ({
      page,
    }) => {
      await page.goto("/")
      await expect(page).toHaveTitle("Saved reports - AI booking audit")
      await expect(
        page.getByRole("heading", { level: 1, name: "Saved reports" }),
      ).toBeVisible()
      await expect(
        page.getByRole("link", { name: /Clearsight Opticians/ }),
      ).toBeVisible()
      await expect(page.getByText("Sample data")).toBeVisible()
      await expect(page.getByLabel("Brand")).toBeVisible()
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
          name: /^Clearsight Opticians is left out of \d+\s+of\s+\d+ ready.to.book answers in London\.$/,
        }),
      ).toBeVisible()
      await expectNoAxeViolations(page)
      await expectNoHorizontalScroll(page)
    })
  })
}

test("the raw answer filter narrows the list and clears", async ({ page }) => {
  await openSampleReport(page)
  const answers = page.locator("#answers")
  const status = answers.getByRole("status")
  const total = await answers.locator("li > details").count()
  await expect(status).toHaveText(`Showing ${total} of ${total} results`)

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

test("a claim link opens its answer and clears a filter that hid it", async ({
  page,
}) => {
  await openSampleReport(page)
  const answers = page.locator("#answers")
  await answers.getByLabel("Engine").selectOption({ label: "Gemini" })

  const link = page
    .locator("#claims")
    .getByRole("link", { name: /^ChatGPT run/ })
    .first()
  const targetId = (await link.getAttribute("href"))!.slice(1)
  const target = page.locator(`[id="${targetId}"]`)
  await expect(target).toBeHidden()
  await expect(target).not.toHaveAttribute("open")

  await link.click()
  await expect(page).toHaveURL(new RegExp(`#${targetId}$`))
  await expect(target).toHaveAttribute("open")
  await expect(target.getByRole("heading", { name: "Turn 2" })).toBeVisible()
  await expect(target).toBeInViewport()
  await expect(answers.getByLabel("Engine")).toHaveValue("all")

  // The hash already names the answer, so only the click handler can reveal
  // it again once the reader closes it and a filter hides it.
  await target.locator("> summary").click()
  await expect(target).not.toHaveAttribute("open")
  await answers.getByLabel("Engine").selectOption({ label: "Gemini" })
  await expect(target).toBeHidden()
  await link.click()
  await expect(target).toHaveAttribute("open")
  await expect(target).toBeInViewport()
  await expect(answers.getByLabel("Engine")).toHaveValue("all")
})

test("an answer named in the URL opens on load", async ({ page }) => {
  await openSampleReport(page)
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

test("a plan evidence link on the actions tab opens its answer on the audit tab", async ({
  page,
}) => {
  await openSampleReport(page)
  await page.getByRole("link", { name: "Actions" }).click()
  await expect(page).toHaveURL(/\/actions$/)
  await expect(
    page.getByRole("heading", { level: 3, name: "Action plan" }),
  ).toBeVisible()
  await expectNoAxeViolations(page)

  const link = page.locator("#plan").getByRole("link").first()
  const href = (await link.getAttribute("href"))!
  const targetId = href.slice(href.indexOf("#") + 1)
  await link.click()
  await expect(page).toHaveURL(new RegExp(`/2026-12-09#${targetId}$`))
  const target = page.locator(`[id="${targetId}"]`)
  await expect(target).toHaveAttribute("open")
  await expect(target).toBeInViewport()
})

test("the scan details tab shows what was scanned and passes axe", async ({
  page,
}) => {
  await openSampleReport(page)
  await page.getByRole("link", { name: "Scan details" }).click()
  await expect(page).toHaveURL(/\/scan$/)
  await expect(
    page.getByRole("heading", { level: 2, name: "What was scanned" }),
  ).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Scan details" }),
  ).toHaveAttribute("aria-current", "page")
  await expectNoAxeViolations(page)
})

test("an unknown report path is a 404", async ({ page }) => {
  const response = await page.goto("/reports/no-such-audit/london/2026-12-09")
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { level: 1, name: "Page not found" }),
  ).toBeVisible()
})
