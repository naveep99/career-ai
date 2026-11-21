import { expect, test } from "@playwright/test";
import { DETAIL_ROUTES, TAB_ROUTES, expectNoHorizontalOverflow, loadDemo, ready } from "./helpers";

test.beforeEach(({}, info) => test.skip(info.project.name !== "mobile", "mobile only"));

const tabBar = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Main" });

test("tab bar shows on the four sections with the right item current", async ({ page }) => {
  const labels = ["Coach", "My Plan", "Projects", "My Career"];
  for (const [i, route] of TAB_ROUTES.entries()) {
    await page.goto(route);
    await ready(page);
    await expect(tabBar(page)).toBeVisible();
    await expect(tabBar(page).getByRole("link", { name: labels[i] })).toHaveAttribute("aria-current", "page");
  }
});

test("tab bar is hidden on detail screens", async ({ page }) => {
  for (const route of DETAIL_ROUTES) {
    await page.goto(route);
    await ready(page);
    await expect(tabBar(page)).toHaveCount(0);
  }
});

test("tapping tabs navigates between sections", async ({ page }) => {
  await page.goto("/coach");
  await ready(page);
  await tabBar(page).getByRole("link", { name: "My Plan" }).tap();
  await expect(page).toHaveURL(/\/plan$/);
  await tabBar(page).getByRole("link", { name: "Projects" }).tap();
  await expect(page).toHaveURL(/\/projects$/);
  await tabBar(page).getByRole("link", { name: "My Career" }).tap();
  await expect(page).toHaveURL(/\/career$/);
  await tabBar(page).getByRole("link", { name: "Coach" }).tap();
  await expect(page).toHaveURL(/\/coach$/);
});

test("back on a direct visit goes to the prototype's parent screen", async ({ page }) => {
  const cases: [string, string, RegExp][] = [
    ["/start", "Back", /\/$/],
    ["/explore/product-analyst", "Back to career paths", /\/explore$/],
    ["/plan/milestones/pa-fundamentals", "Back to My Plan", /\/plan$/],
    ["/projects/onboarding-funnel", "Back to Projects", /\/projects$/],
    ["/review/weekly", "Close weekly review", /\/coach$/],
    ["/career/assets/onboarding-funnel", "Back to My Career", /\/career$/],
  ];
  for (const [route, label, expected] of cases) {
    await page.goto(route);
    await ready(page);
    await page.getByRole("button", { name: label }).tap();
    await expect(page, `${route} → back`).toHaveURL(expected);
  }
});

test("back after in-app navigation returns to where you came from", async ({ page }) => {
  // Practice is reachable from Coach, Milestone and Path detail; back must return to the origin.
  await loadDemo(page);
  await page.getByRole("region", { name: "Today's focus" }).getByRole("link", { name: "Resume" }).tap();
  await expect(page).toHaveURL(/\/plan\/milestones\/pa-fundamentals$/);
  await page.getByRole("button", { name: "Back to My Plan" }).tap();
  await expect(page).toHaveURL(/\/coach$/);
});

test("no horizontal overflow at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const route of ["/", "/coach", "/plan/milestones/pa-fundamentals", "/dev/ui"]) {
    await page.goto(route);
    await ready(page);
    await expectNoHorizontalOverflow(page);
  }
});
