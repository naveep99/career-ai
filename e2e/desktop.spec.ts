import { expect, test } from "@playwright/test";
import { loadDemo, ready } from "./helpers";

test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "desktop only"));
// These tests check the workspace shell against the demo journey (explicitly loaded).
test.beforeEach(async ({ page }) => loadDemo(page));

const sidebar = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Main" });
const panel = (page: import("@playwright/test").Page) => page.getByRole("complementary", { name: /Your week|My Plan|Projects|My Career/ });

test("shell: sidebar + coach chat + context panel, no tab bar", async ({ page }) => {
  await page.goto("/coach");
  await ready(page);
  await expect(sidebar(page)).toHaveCount(1);
  await expect(sidebar(page).getByRole("link", { name: /Coach/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "Coach" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Your week" })).toBeVisible();
  await expect(page.getByText("Product Analyst", { exact: true })).toBeVisible();
  await expect(page.getByText("Week 2 of 8 · Product metrics")).toBeVisible();
});

test("sidebar switches the context panel while the chat stays central", async ({ page }) => {
  await page.goto("/coach");
  await ready(page);
  const cases: [RegExp, RegExp, string][] = [
    [/My Plan/, /\/plan$/, "My Plan"],
    [/Projects/, /\/projects$/, "Projects"],
    [/My Career/, /\/career$/, "My Career"],
    [/Coach/, /\/coach$/, "Your week"],
  ];
  for (const [link, url, title] of cases) {
    await sidebar(page).getByRole("link", { name: link }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Coach" })).toBeVisible();
  }
  // Projects panel derives step from the single project progress source.
  await sidebar(page).getByRole("link", { name: /Projects/ }).click();
  await expect(page.getByText("Active · step 3 of 6")).toBeVisible();
  await expect(page.getByText("2 of 6 steps done")).toBeVisible();
});

test("panel collapses and the choice persists across reloads", async ({ page }) => {
  await page.goto("/plan");
  await ready(page);
  await expect(panel(page)).toBeVisible();
  await page.getByRole("button", { name: "Hide panel" }).click();
  await expect(panel(page)).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(panel(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Show context" }).click();
  await expect(panel(page)).toBeVisible();
});

test("coach chat: send → typing → reply, persisted across reloads", async ({ page }) => {
  await page.goto("/coach");
  await ready(page);
  await page.getByRole("textbox", { name: "Message your career coach" }).fill("I had a rough week at work");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("I had a rough week at work")).toBeVisible();
  await expect(page.getByRole("status", { name: "Coach is typing" })).toBeVisible();
  await expect(page.getByText(/Is this about your plan, your learning, or something at work\?/)).toBeVisible();
  await expect(page.getByRole("button", { name: "What should I work on today?" })).toBeVisible();
  await page.reload();
  await ready(page);
  await expect(page.getByText("I had a rough week at work")).toBeVisible();
});

test("recent conversations come from coach threads", async ({ page }) => {
  await page.goto("/coach");
  await ready(page);
  await expect(page.getByRole("heading", { name: "Recent conversations" })).toBeVisible();
  await expect(page.getByText("Funnel project, step 3")).toBeVisible();
  await expect(page.getByText("Product vs Business Analyst")).toBeVisible();
});

test("detail screens open in the centre column without the panel", async ({ page }) => {
  await page.goto("/plan/milestones/pa-fundamentals");
  await ready(page);
  await expect(page.getByRole("heading", { level: 1, name: "Product metrics fundamentals" })).toBeVisible();
  await expect(sidebar(page).getByRole("link", { name: /My Plan/ })).toHaveAttribute("aria-current", "page");
  await expect(panel(page)).toHaveCount(0);
});

test("derived numbers follow the stored pace (single source of truth)", async ({ page }) => {
  await page.goto("/coach");
  await ready(page);
  // Change the persisted pace to 3 hrs/week, as Plan/Roadmap/Weekly will do via setHours.
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("careerai:v1") ?? '{"state":{},"version":1}');
    raw.state.hoursPerWeek = 3;
    localStorage.setItem("careerai:v1", JSON.stringify(raw));
  });
  await page.reload();
  await ready(page);
  // 40 hrs of roadmap at 3 hrs/week → phases end at weeks 4, 7, 10, 14.
  await expect(page.getByText("Week 2 of 14 · Product metrics")).toBeVisible();
  await expect(sidebar(page).getByText("14-week roadmap")).toBeVisible();
  await sidebar(page).getByRole("link", { name: /My Plan/ }).click();
  await expect(page.getByText("Week 1–4")).toBeVisible();
  await expect(page.getByText("Week 11–14")).toBeVisible();
});
