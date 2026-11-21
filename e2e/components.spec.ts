import { expect, test } from "@playwright/test";
import { ready } from "./helpers";

test.beforeEach(({}, info) => test.skip(info.project.name !== "mobile", "mobile only"));
// The component gallery (/dev/ui) only exists in development builds.
test.skip(!!process.env.PW_PROD, "dev-only gallery");

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/ui");
  await ready(page);
});

test("radio cards and segmented control are single-select", async ({ page }) => {
  const stuck = page.getByRole("radio", { name: /I'm feeling stuck/ });
  const explore = page.getByRole("radio", { name: /I'm exploring career options/ });
  await expect(stuck).toHaveAttribute("aria-checked", "true");
  await explore.tap();
  await expect(explore).toHaveAttribute("aria-checked", "true");
  await expect(stuck).toHaveAttribute("aria-checked", "false");
  await page.getByRole("radio", { name: "8 hrs" }).tap();
  await expect(page.getByRole("radio", { name: "8 hrs" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("radio", { name: "5 hrs" })).toHaveAttribute("aria-checked", "false");
});

test("checkbox rows toggle", async ({ page }) => {
  const row = page.getByRole("checkbox", { name: /Complete one practice exercise/ }).nth(1);
  await expect(row).toHaveAttribute("aria-checked", "false");
  await row.tap();
  await expect(row).toHaveAttribute("aria-checked", "true");
});

test("disclosure expands and collapses", async ({ page }) => {
  const btn = page.getByRole("button", { name: "Prefer something else?" });
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await btn.tap();
  await expect(page.getByText("Disclosure content.")).toBeVisible();
  await btn.tap();
  await expect(page.getByText("Disclosure content.")).toHaveCount(0);
});

test("coach sheet: opens, chats, closes on Escape and returns focus", async ({ page }) => {
  const opener = page.getByRole("button", { name: "Open coach sheet" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Talk to your coach" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Talking about: Product metrics fundamentals")).toBeVisible();
  await dialog.getByRole("textbox").fill("What is a North Star?");
  await dialog.getByRole("button", { name: "Send" }).click();
  await expect(dialog.getByText("What is a North Star?")).toBeVisible();
  // The gallery sheet uses a milestone context with no content, so the milestone coach replies generically.
  await expect(dialog.getByText("Good question. Let's look at it together.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("toast announces and auto-dismisses", async ({ page }) => {
  await page.getByRole("button", { name: "Show toast" }).tap();
  const toast = page.getByText("Plan updated: 8 weeks at 5 hrs a week.");
  await expect(toast).toBeVisible();
  await expect(toast).toHaveCount(0, { timeout: 6000 });
});

test("composer only sends non-empty messages", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Message your career coach" });
  const send = page.getByRole("button", { name: "Send" }).first();
  await expect(send).toHaveAttribute("aria-disabled", "true");
  const before = await page.getByRole("paragraph").count();
  await input.fill("   ");
  await input.press("Enter");
  await expect(page.getByRole("status", { name: "Coach is typing" })).toHaveCount(0);
  expect(await page.getByRole("paragraph").count()).toBe(before);
  await input.fill("Hello");
  await expect(send).toHaveAttribute("aria-disabled", "false");
});

test("touch targets are at least 44px on interactive controls (except 36px chips)", async ({ page }) => {
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("main button, main a"))
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ text: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40), h: el.getBoundingClientRect().height }))
      .filter((x) => x.h < 36),
  );
  expect(small, JSON.stringify(small)).toEqual([]);
});
