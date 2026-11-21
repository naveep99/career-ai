import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, isDesktop, loadDemo, loadNewRoadmap, ready, trackErrors } from "./helpers";

/*
 * Phase 3 — the core coaching experience.
 * Demo state (Aarushi): Product Analyst, 5 hrs/week, 8 weeks. Milestones 1–2 done,
 * "Product metrics fundamentals" in progress with 2 of 4 checks → week 2.
 * This week: fundamentals (in progress), North Star (not started), practice (not started), project (done) → 1 of 4.
 */

const panel = (page: Page) => page.getByRole("complementary", { name: /Your week|My Plan/ });
const progressCard = (page: Page) => page.getByRole("region", { name: "Your progress" });
const focus = (page: Page) => page.getByRole("region", { name: "Today's focus" }).first();
const planHeader = (page: Page) => page.getByText(/^Towards .* hrs a week$/);
const typing = (page: Page) => page.getByRole("status", { name: "Coach is typing" });
const pending = (page: Page) => page.getByRole("region", { name: /^Suggested change:/ }).last();

async function coachSays(page: Page, chip: string) {
  await page.getByRole("button", { name: chip, exact: true }).click();
  await expect(typing(page)).toHaveCount(0, { timeout: 10_000 });
}

async function coachType(page: Page, text: string) {
  const box = page.getByRole("textbox", { name: "Message your career coach" });
  await box.fill(text);
  await box.press("Enter");
  await expect(typing(page)).toBeVisible();
  await expect(typing(page)).toHaveCount(0, { timeout: 10_000 });
}

/** The tasks list on the current surface (Coach Home card on mobile, panel on desktop). */
async function openWeekTasks(page: Page, desktop: boolean) {
  if (!desktop) await progressCard(page).getByRole("button", { name: /This week/ }).click();
  return page.getByRole("list", { name: "This week's tasks" }).first();
}

test.describe("Coach Home", () => {
  test("shows goal, week, today's focus and weekly progress", async ({ page }, info) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    if (isDesktop(info)) {
      await expect(panel(page).getByText("Product Analyst", { exact: true })).toBeVisible();
      await expect(panel(page).getByText("Week 2 of 8 · Product metrics")).toBeVisible();
      await expect(panel(page).getByText("1 of 4 done")).toBeVisible();
    } else {
      // Arrives at the top: greeting and goal card in view, not scrolled down to the chat.
      await expect(page.getByRole("heading", { level: 1, name: "Hey, Aarushi." })).toBeInViewport();
      await expect(progressCard(page)).toBeInViewport();
      await expect(progressCard(page).getByText("Become a Product Analyst")).toBeVisible();
      await expect(progressCard(page).getByText("Week 2 of 8")).toBeVisible();
      await expect(progressCard(page).getByText(/This week 1 of 4/)).toBeVisible();
    }
    await expect(focus(page).getByText("Product metrics fundamentals")).toBeVisible();
    await expect(focus(page).getByText("2 of 4 checks")).toBeVisible();
    await expect(focus(page).getByRole("link", { name: "Resume" })).toHaveAttribute("href", "/plan/milestones/pa-fundamentals");
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("tasks show details and actions; completion persists and updates the plan", async ({ page }, info) => {
    const errors = trackErrors(page);
    const desktop = isDesktop(info);
    await loadDemo(page);
    const tasks = await openWeekTasks(page, desktop);
    await expect(tasks.getByRole("listitem")).toHaveCount(4);
    await expect(tasks.getByText("Learn · ~3 hrs · In progress")).toBeVisible();

    // Details + actions. The practice task follows its practice set, so it isn't ticked by hand.
    await expect(tasks.getByRole("img", { name: "Not started: Product metrics in practice" })).toBeVisible();
    await tasks.getByRole("button", { name: /Product metrics in practice/ }).click();
    await expect(tasks.getByText(/4 exercises · Decide which numbers matter/)).toBeVisible();
    await expect(tasks.getByRole("link", { name: "Practise" })).toHaveAttribute("href", "/practice/product-metrics");
    await expect(tasks.getByRole("link", { name: "Open milestone" })).toHaveAttribute("href", "/plan/milestones/pa-fundamentals");

    // Learn task: ticking completes its milestone
    await tasks.getByRole("checkbox", { name: "Mark done: Choosing a North Star metric" }).click();
    await expect(page.getByText('"Choosing a North Star metric" complete.')).toBeVisible();

    await page.reload();
    await ready(page);
    const after = await openWeekTasks(page, desktop);
    await expect(after.getByRole("checkbox", { name: "Mark not done: Choosing a North Star metric" })).toBeVisible();

    // The plan agrees
    if (desktop) {
      await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /My Plan/ }).click();
      await expect(panel(page).getByText("3 of 11 milestones done")).toBeVisible();
    } else {
      await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "My Plan" }).tap();
      await expect(page.getByText("3 of 11 milestones", { exact: true })).toBeVisible();
      await expect(page.getByText("2 of 4 done")).toBeVisible();
    }
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

test.describe("My Plan", () => {
  test.beforeEach(({}, info) => test.skip(isDesktop(info), "My Plan page is mobile; desktop uses the plan panel (tested below)"));

  test("header, phases, expansion and milestones", async ({ page }) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/plan");
    await ready(page);
    await expect(planHeader(page)).toHaveText("Towards Product Analyst · Week 2 of 8 · 5 hrs a week");
    await expect(page.getByText("2 of 11 milestones", { exact: true })).toBeVisible();
    await expect(page.getByText("Now: Product metrics & analytical thinking")).toBeVisible();

    // Four phases; the current one is open with its milestones.
    const phaseButtons = page.getByRole("button", { name: /^Phase \d/ });
    await expect(phaseButtons).toHaveCount(4);
    await expect(phaseButtons.first()).toHaveAttribute("aria-expanded", "true");
    const p1 = page.getByRole("list", { name: "Product metrics & analytical thinking milestones" });
    await expect(p1.getByRole("link", { name: /What product metrics are for/ })).toContainText("Done");
    await expect(p1.getByRole("link", { name: /Product metrics fundamentals/ })).toContainText("In progress");
    await expect(p1.getByRole("link", { name: /Product metrics fundamentals/ })).toContainText("2 of 4 checks");
    await expect(p1.getByRole("link", { name: /Choosing a North Star metric/ })).toContainText("Up next");

    // Expand phase 2
    await page.getByRole("button", { name: /Phase 2 · Week 3–4/ }).click();
    const p2 = page.getByRole("list", { name: "Advanced SQL & cohort analysis milestones" });
    await expect(p2.getByRole("link", { name: /Window functions/ })).toHaveAttribute("href", "/plan/milestones/pa-window");
    await expect(page.getByRole("list", { name: "Skills in this phase" }).last()).toContainText("Cohort analysis");
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("pace changes re-pace the roadmap and never touch completed work", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/plan");
    await ready(page);
    await page.getByRole("button", { name: "Adjust" }).click();
    await page.getByRole("radio", { name: "3 hrs" }).click();
    await expect(planHeader(page)).toHaveText("Towards Product Analyst · Week 2 of 14 · 3 hrs a week");
    await expect(page.getByText("Plan updated: 14 weeks at 3 hrs a week.")).toBeVisible();
    await expect(page.getByText("2 of 11 milestones", { exact: true })).toBeVisible();
    await page.reload();
    await ready(page);
    await expect(planHeader(page)).toHaveText("Towards Product Analyst · Week 2 of 14 · 3 hrs a week");
    await page.getByRole("button", { name: "Adjust" }).click();
    await page.getByRole("radio", { name: "8 hrs" }).click();
    await expect(planHeader(page)).toHaveText("Towards Product Analyst · Week 1 of 5 · 8 hrs a week");
    await expect(page.getByText("2 of 11 milestones", { exact: true })).toBeVisible();
    // Coach Home agrees
    await page.goto("/coach");
    await ready(page);
    await expect(progressCard(page).getByText("Week 1 of 5")).toBeVisible();
  });

  test("skip SQL foundations: explained, cancellable, keeps completed work, restorable", async ({ page }) => {
    const errors = trackErrors(page);
    await loadNewRoadmap(page);
    await expect(planHeader(page)).toHaveText("Towards Product Analyst · Week 1 of 10 · 5 hrs a week");

    // Finish the first SQL milestone first, so we can check it survives the skip.
    await page.getByRole("checkbox", { name: "Mark done: SELECT, filters and sorting" }).click();
    await expect(page.getByText("1 of 14 milestones", { exact: true })).toBeVisible();

    // Explain → cancel
    await page.getByRole("button", { name: "I already know SQL fundamentals" }).click();
    const dialog = page.getByRole("dialog", { name: "Skip SQL foundations?" });
    await expect(dialog.getByText("GROUP BY and aggregates", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Joins without duplicate rows", { exact: true })).toBeVisible();
    await expect(dialog.getByText("SELECT, filters and sorting", { exact: true })).toHaveCount(0); // finished work isn't "skipped"
    await expect(dialog.getByText(/Later phases assume you can/)).toBeVisible();
    await expect(dialog.getByText("Week 10 → Week 9")).toBeVisible();
    await dialog.getByRole("button", { name: "Keep it" }).click();
    await expect(planHeader(page)).toHaveText("Towards Product Analyst · Week 1 of 10 · 5 hrs a week");

    // Confirm
    await page.getByRole("button", { name: "I already know SQL fundamentals" }).click();
    await dialog.getByRole("button", { name: "Skip this phase" }).click();
    await expect(planHeader(page)).toHaveText(/Week \d+ of 9 · 5 hrs a week/);
    await expect(page.getByText("1 of 12 milestones", { exact: true })).toBeVisible();
    await expect(page.getByText("Now: Product metrics & analytical thinking")).toBeVisible();

    // Completed work preserved
    await page.goto("/plan/milestones/pa-sql-select");
    await ready(page);
    await expect(page.getByText("Done", { exact: true }).first()).toBeVisible();
    await page.goto("/plan/milestones/pa-sql-group");
    await ready(page);
    await expect(page.getByRole("button", { name: "Restore this milestone" })).toBeVisible();

    // Restore the phase
    await page.goto("/plan");
    await ready(page);
    await page.getByRole("button", { name: /Phase 1 ·/ }).click();
    await page.getByRole("button", { name: "Restore this phase" }).click();
    await expect(planHeader(page)).toHaveText(/of 10 · 5 hrs a week/);
    await expect(page.getByText("1 of 14 milestones", { exact: true })).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("skip a single optional milestone with confirmation", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/plan");
    await ready(page);
    await page.getByRole("button", { name: /Phase 2 ·/ }).click();
    await page.getByRole("button", { name: "I already know this" }).click();
    const dialog = page.getByRole("dialog", { name: 'Skip "SQL refresher: joins & aggregates"?' });
    await dialog.getByRole("button", { name: "Skip this milestone" }).click();
    await expect(page.getByText("2 of 10 milestones", { exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Advanced SQL & cohort analysis milestones" }).getByText("Skipped", { exact: true })).toBeVisible();
  });
});

test.describe("Milestone detail", () => {
  test("context, objectives, concepts, resources, practice and criteria", async ({ page }) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/plan/milestones/pa-fundamentals");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "Product metrics fundamentals" })).toBeVisible();
    await expect(page.getByText("Phase 1 · Week 1–2")).toBeVisible();
    await expect(page.getByText(/on your path to Product Analyst/)).toBeVisible();
    await expect(page.getByText("Explain activation, retention, conversion and engagement")).toBeVisible();

    // Concepts with example and illustration
    await page.getByRole("button", { name: "Retention", exact: true }).click();
    await expect(page.getByText(/whether people come back over time/i)).toBeVisible();
    await expect(page.getByRole("figure", { name: "Example retention cohort table" })).toBeVisible();

    // Resources: typed, timed, no links; marking persists
    const guide = page.getByRole("article", { name: "The North Star Playbook, chapters 1–3" });
    await expect(guide.getByText("Amplitude · ~45 min")).toBeVisible();
    await guide.getByRole("checkbox", { name: "Mark as read" }).click();
    await expect(guide.getByRole("checkbox", { name: "Done" })).toBeVisible();
    await page.getByRole("button", { name: "Prefer something else?" }).click();
    await expect(page.getByRole("article", { name: "Talk it through" }).getByRole("button", { name: "Talk it through" })).toBeVisible();
    await expect(page.locator("article a[href^='http']")).toHaveCount(0);

    // Practice bridge
    await expect(page.getByRole("link", { name: "Open practice set" })).toHaveAttribute("href", "/practice/product-metrics");

    // Completion criteria: deliberate completion only
    const complete = page.getByRole("button", { name: "Mark complete" });
    await expect(complete).toBeDisabled();
    await expect(page.getByText("Tick all 4 checks to complete this milestone.")).toBeVisible();
    await page.getByRole("checkbox", { name: "How you would measure it" }).click();
    await page.getByRole("checkbox", { name: "What decision it could inform" }).click();
    await expect(complete).toBeEnabled();
    await complete.click();
    await expect(page.getByText("Milestone complete. Next up: choosing a north star metric.")).toBeVisible();

    await page.reload();
    await ready(page);
    await expect(page.getByText("Milestone complete. Next up: choosing a north star metric.")).toBeVisible();
    await expect(page.getByRole("article", { name: "The North Star Playbook, chapters 1–3" }).getByRole("checkbox", { name: "Done" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Next milestone" })).toHaveAttribute("href", "/plan/milestones/pa-north-star");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("opening a milestone doesn't start or complete it", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/plan/milestones/pa-north-star");
    await ready(page);
    await expect(page.getByText("Up next", { exact: true })).toBeVisible();
    await page.reload();
    await ready(page);
    await expect(page.getByText("Up next", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Start milestone" }).click();
    await expect(page.getByText("In progress", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark complete" })).toBeDisabled();
  });

  test("the milestone coach knows the goal, profile and progress", async ({ page }) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/plan/milestones/pa-fundamentals");
    await ready(page);
    await page.getByRole("button", { name: "Ask my coach" }).click();
    const sheet = page.getByRole("dialog", { name: "Talk to your coach" });
    await expect(sheet.getByText(/with 2 of 4 checks ticked/)).toBeVisible();
    for (const s of ["Explain this more simply", "Give me an example", "Why does this matter for my career?"]) {
      await expect(sheet.getByRole("button", { name: s })).toBeVisible();
    }
    await sheet.getByRole("button", { name: "Why does this matter for my career?" }).click();
    await expect(sheet.getByText(/For your goal of becoming a Product Analyst/)).toBeVisible();
    await expect(sheet.getByText(/builds on your work as a Data Analyst/)).toBeVisible();

    await sheet.getByRole("button", { name: "Help me with this" }).click();
    await expect(sheet.getByText(/Start with being able to explain "how you would measure it"/)).toBeVisible();

    await sheet.getByRole("textbox").fill("what is retention exactly?");
    await sheet.getByRole("button", { name: "Send" }).click();
    await expect(sheet.getByText("Retention: Whether people come back over time, usually measured by cohort.")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Practise with your coach" }).click();
    await expect(sheet.getByText(/Here's one: Two short scenarios/)).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

test.describe("Coach actions (propose → confirm)", () => {
  test("cancel leaves the plan unchanged; apply changes it everywhere", async ({ page }, info) => {
    const errors = trackErrors(page);
    const desktop = isDesktop(info);
    await loadDemo(page);
    const week = () => (desktop ? panel(page).getByText(/^Week \d+ of \d+ ·/) : progressCard(page).getByText(/^Week \d+ of \d+$/));

    await coachType(page, "Can we revise my roadmap?");
    await coachSays(page, "Work is busy, I have less time");
    await expect(pending(page)).toContainText("Change to 3 hrs a week");
    await expect(pending(page)).toContainText("5 hrs a week");
    await expect(pending(page)).toContainText("Week 14");
    await expect(week()).toHaveText(desktop ? "Week 2 of 8 · Product metrics" : "Week 2 of 8");

    // The proposal survives a reload without being applied.
    await page.reload();
    await ready(page);
    await expect(week()).toHaveText(desktop ? "Week 2 of 8 · Product metrics" : "Week 2 of 8");
    await pending(page).getByRole("button", { name: "Not now" }).click();
    await expect(page.getByRole("region", { name: /^Not applied:/ })).toBeVisible();
    await expect(page.getByText("No problem. Your plan stays exactly as it is.")).toBeVisible();
    await expect(week()).toHaveText(desktop ? "Week 2 of 8 · Product metrics" : "Week 2 of 8");

    await coachType(page, "I've fallen behind");
    await expect(pending(page)).toContainText("Change to 3 hrs a week");
    await pending(page).getByRole("button", { name: "Apply change" }).click();
    await expect(page.getByRole("region", { name: /^Plan updated:/ })).toBeVisible();
    await expect(page.getByText("Done. You're now on 3 hrs a week, finishing around week 14.")).toBeVisible();
    await expect(week()).toHaveText(desktop ? "Week 2 of 14 · Product metrics" : "Week 2 of 14");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("skip a phase from free text", async ({ page }, info) => {
    await loadNewRoadmap(page);
    await page.goto("/coach");
    await ready(page);
    await coachType(page, "I already know SQL, can I skip that part?");
    await expect(pending(page)).toContainText("Skip SQL foundations");
    await pending(page).getByRole("button", { name: "Apply change" }).click();
    await expect(page.getByText(/Done. I've skipped SQL foundations/)).toBeVisible();
    if (isDesktop(info)) {
      await expect(panel(page).getByText(/Week 1 of 8 · Product metrics/)).toBeVisible();
    } else {
      await expect(progressCard(page).getByText("Week 1 of 8")).toBeVisible();
    }
  });

  test("rearrange upcoming milestones", async ({ page }) => {
    await loadNewRoadmap(page);
    await page.goto("/coach");
    await ready(page);
    await coachType(page, "Can we change the order of what's next?");
    await expect(pending(page)).toContainText('Do "Joins without duplicate rows" next');
    await expect(pending(page)).toContainText("GROUP BY and aggregates");
    await pending(page).getByRole("button", { name: "Apply change" }).click();
    await page.goto("/plan/milestones/pa-sql-select");
    await ready(page);
    await page.getByRole("checkbox", { name: "Choose columns with SELECT" }).click();
    await page.getByRole("checkbox", { name: "Filter rows with WHERE" }).click();
    await page.getByRole("checkbox", { name: "Sort and limit results" }).click();
    await page.getByRole("button", { name: "Mark complete" }).click();
    await expect(page.getByText("Milestone complete. Next up: joins without duplicate rows.")).toBeVisible();
  });

  test("a stale proposal isn't applied", async ({ page }, info) => {
    test.skip(!isDesktop(info), "uses the desktop panel's pace control next to the chat");
    await loadDemo(page);
    await coachType(page, "I've fallen behind this week");
    await expect(pending(page)).toContainText("Change to 3 hrs a week");
    // Change pace directly in the plan panel first.
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /My Plan/ }).click();
    await panel(page).getByRole("radio", { name: "3 hrs" }).click();
    await pending(page).getByRole("button", { name: "Apply change" }).click();
    await expect(page.getByRole("region", { name: /^No longer applies:/ })).toBeVisible();
    await expect(page.getByText(/Your plan has changed since I suggested that/)).toBeVisible();
  });
});

test.describe("Desktop panel", () => {
  test.beforeEach(({}, info) => test.skip(!isDesktop(info), "desktop only"));

  test("plan panel: pace, phases and skip use the same logic", async ({ page }) => {
    const errors = trackErrors(page);
    await loadNewRoadmap(page);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /My Plan/ }).click();
    await expect(panel(page).getByText("10 weeks")).toBeVisible();
    await panel(page).getByRole("button", { name: "I already know SQL fundamentals" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Skip this phase" }).click();
    await expect(panel(page).getByText("8 weeks")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" }).getByText("8-week roadmap")).toBeVisible();
    await page.getByRole("button", { name: "Hide panel" }).click();
    await expect(panel(page)).toHaveCount(0);
    await page.getByRole("button", { name: "Show context" }).click();
    await expect(panel(page).getByText("8 weeks")).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

test.describe("Integrity", () => {
  test("reset clears Phase 3 progress; demo and new users stay separate", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/plan/milestones/pa-fundamentals");
    await ready(page);
    await page.getByRole("checkbox", { name: "How you would measure it" }).click();
    await loadNewRoadmap(page);
    await expect(page.getByText("0 of 14 milestones", { exact: true }).or(page.getByText("0 of 14 milestones done"))).toBeVisible();
    await page.goto("/plan/milestones/pa-fundamentals");
    await ready(page);
    await expect(page.getByText("Up next", { exact: true })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "How you would measure it" })).toHaveAttribute("aria-checked", "false");
  });

  test("workspace links work and nothing overflows", async ({ page }) => {
    await loadDemo(page);
    const routes = ["/coach", "/plan", "/plan/milestones/pa-fundamentals", "/plan/milestones/pa-north-star", "/plan/milestones/pa-cohort"];
    const hrefs = new Set<string>();
    for (const r of routes) {
      await page.goto(r);
      await ready(page);
      await expectNoHorizontalOverflow(page);
      for (const a of await page.locator("a[href^='/']").filter({ visible: true }).all()) hrefs.add((await a.getAttribute("href"))!.split("#")[0]);
    }
    for (const h of hrefs) {
      await page.goto(h);
      await expect(page.getByRole("heading", { name: "I couldn't find that page." }), `broken link ${h}`).toHaveCount(0);
    }
  });
});
