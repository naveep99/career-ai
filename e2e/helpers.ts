import { expect, type Page } from "@playwright/test";

export const JOURNEY_ROUTES = [
  "/",
  "/start",
  "/start/chat",
  "/start/snapshot",
  "/explore",
  "/explore/product-analyst",
  "/explore/business-analyst",
  "/explore/data-scientist",
  "/goal",
  "/roadmap/new",
];

export const TAB_ROUTES = ["/coach", "/plan", "/projects", "/career"];

export const DETAIL_ROUTES = [
  "/plan/milestones/pa-fundamentals",
  "/practice/product-metrics",
  "/projects/onboarding-funnel",
  "/projects/onboarding-funnel/review",
  "/review/weekly",
  "/career/assets/onboarding-funnel",
];

/** Collects console errors and uncaught exceptions for the page's lifetime. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "page should not scroll horizontally").toBeLessThanOrEqual(0);
}

/** Wait until the store has hydrated (HydrationGate removed). */
export async function ready(page: Page) {
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
}

/** Explicitly load the demo journey (Aarushi, week 2) through the dev page. */
export async function loadDemo(page: Page) {
  await page.goto("/dev/demo");
  await ready(page);
  await page.getByRole("button", { name: "Load demo: Aarushi, week 2" }).click();
  await expect(page).toHaveURL(/\/coach$/);
  await ready(page);
}

/** Start from a clean new user. */
export async function resetToNewUser(page: Page) {
  await page.goto("/dev/demo");
  await ready(page);
  await page.getByRole("button", { name: "Reset to a new user" }).click();
  await expect(page).toHaveURL(/\/$/);
  await ready(page);
}

const typing = (page: Page) => page.getByRole("status", { name: "Coach is typing" });

/** Wait for the coach to finish replying. */
export async function coachReplied(page: Page) {
  await expect(typing(page)).toHaveCount(0, { timeout: 10_000 });
}

/** Tap a suggested reply in onboarding and wait for the coach. */
export async function tapReply(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).click();
  await expect(typing(page)).toBeVisible();
  await coachReplied(page);
}

/** Type a free-text message in onboarding and wait for the coach. */
export async function typeReply(page: Page, text: string) {
  await page.getByRole("textbox", { name: "Message your coach" }).fill(text);
  await page.getByRole("textbox", { name: "Message your coach" }).press("Enter");
  await expect(typing(page)).toBeVisible();
  await coachReplied(page);
}

/** Welcome → situation → conversation. */
export async function beginJourney(page: Page, situation: RegExp) {
  await resetToNewUser(page);
  await page.getByRole("link", { name: /Start my career journey/ }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.getByRole("radio", { name: situation }).click();
  await page.getByRole("button", { name: /Continue|Talk to my coach/ }).click();
}

/** A new user who just got a Product Analyst roadmap and never mentioned SQL (has SQL foundations). */
export async function loadNewRoadmap(page: Page) {
  await page.goto("/dev/demo");
  await ready(page);
  await page.getByRole("button", { name: "Load new roadmap: Product Analyst, no SQL yet" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await ready(page);
}

export const isDesktop = (info: { project: { name: string } }) => info.project.name === "desktop" || info.project.name === "ai-desktop";
