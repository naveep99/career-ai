import { expect, test } from "@playwright/test";
import { DETAIL_ROUTES, JOURNEY_ROUTES, TAB_ROUTES, expectNoHorizontalOverflow, ready, trackErrors } from "./helpers";

const ALL = [...JOURNEY_ROUTES, ...TAB_ROUTES, ...DETAIL_ROUTES];

test.describe("every route renders", () => {
  for (const route of ALL) {
    test(route, async ({ page }, info) => {
      const errors = trackErrors(page);
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await ready(page);
      const desktopTab = info.project.name === "desktop" && TAB_ROUTES.includes(route);
      // On desktop the four sections show the coach chat (h1 "Coach") plus the section's panel.
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      if (desktopTab) await expect(page.getByRole("heading", { level: 1, name: "Coach" })).toBeVisible();
      await expectNoHorizontalOverflow(page);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }
});

// With Cache Components the shell streams before notFound() runs, so the status is 200;
// the not-found UI (and noindex) is what users get. See Phase 1 report.
test("unknown ids show the not-found page", async ({ page }) => {
  for (const route of ["/explore/astronaut", "/projects/nope", "/plan/milestones/nope", "/practice/nope"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: "I couldn't find that page." })).toBeVisible();
  }
});
