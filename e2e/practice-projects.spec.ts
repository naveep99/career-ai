import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, isDesktop, loadDemo, loadNewRoadmap, ready, trackErrors } from "./helpers";

/*
 * Phase 4 — Practice and Projects.
 * Demo: Product Analyst, week 2; funnel project steps 1–2 complete, step 3 drafted.
 */

const check = (page: Page) => page.getByRole("button", { name: "Check my answer" });
const feedback = (page: Page) => page.getByRole("region", { name: "Feedback" });

/** Read the persisted store (to verify skill state precisely). */
async function stored(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("careerai:v1") ?? "{}").state);
}

/** Answer all four "Product metrics in practice" exercises well. */
async function completeProductMetrics(page: Page) {
  await page.goto("/practice/product-metrics");
  await ready(page);
  await page.getByRole("button", { name: /Start practising|Resume at exercise/ }).click();
  for (const n of ["New users who finish 3 sessions in week 1", "Weekly listening minutes per active user", "Day-30 retention (March signups)"]) {
    await page.getByRole("checkbox", { name: n }).click();
  }
  await check(page).click();
  await expect(feedback(page)).toContainText("Strong");
  await page.getByRole("button", { name: "Next exercise" }).click();
  await page.getByRole("radio", { name: "First order delivered" }).click();
  await check(page).click();
  await expect(feedback(page)).toContainText("Strong");
  await page.getByRole("button", { name: "Next exercise" }).click();
  await page.getByRole("textbox", { name: "Your answer in %" }).fill("28");
  await check(page).click();
  await expect(feedback(page)).toContainText("Strong");
  await page.getByRole("button", { name: "Next exercise" }).click();
  await page
    .getByRole("textbox", { name: "Your answer" })
    .fill("Weekly active teams: the number of teams where at least two people create or share a document each week. It reflects the value of collaborating and leads revenue and renewals, unlike sign-ups, which are a vanity metric.");
  await check(page).click();
  await expect(feedback(page)).toContainText("Strong");
}

test.describe("Practice", () => {
  test("home recommends the set for the current milestone and opens it", async ({ page }) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/practice");
    await ready(page);
    const rec = page.getByRole("region", { name: "Recommended practice" });
    await expect(rec.getByRole("heading", { name: "Product metrics in practice" })).toBeVisible();
    await expect(rec).toContainText("current milestone, product metrics fundamentals");
    await expect(rec).toContainText("4 exercises · about 30 min");
    await expect(page.getByRole("heading", { name: "Up next" })).toBeVisible();
    await rec.getByRole("link", { name: "Start" }).click();
    await expect(page).toHaveURL(/\/practice\/product-metrics$/);
    await expect(page.getByRole("list", { name: "Exercises" }).getByRole("listitem")).toHaveCount(4);
    await page.getByRole("button", { name: "Start practising" }).click();
    await expect(page.getByText("Exercise 1 of 4")).toBeVisible();
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("multi-select with hints, feedback, retry and saved attempts", async ({ page }) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/practice/product-metrics");
    await ready(page);
    await page.getByRole("button", { name: "Start practising" }).click();

    await page.getByRole("button", { name: "Get a hint (1 of 2)" }).click();
    await expect(page.getByText(/Hint 1\./)).toBeVisible();
    await page.getByRole("button", { name: "Another hint (2 of 2)" }).click();
    await expect(page.getByText(/Hint 2\./)).toBeVisible();
    await expect(page.getByText("Hints don't affect your progress.")).toBeVisible();

    for (const n of ["New users who finish 3 sessions in week 1", "App store rating"]) await page.getByRole("checkbox", { name: n }).click();
    await check(page).click();
    await expect(feedback(page)).toContainText("Needs another look");
    await expect(feedback(page)).toContainText('You selected "App store rating"');
    await expect(feedback(page)).toContainText("You didn't select");
    // The full explanation isn't revealed until it's right or the user asks.
    await expect(page.getByRole("region", { name: "Explanation" })).toHaveCount(0);

    await page.getByRole("button", { name: "Try again" }).click();
    for (const n of ["New users who finish 3 sessions in week 1", "Weekly listening minutes per active user", "Day-30 retention (March signups)"]) {
      await page.getByRole("checkbox", { name: n }).click();
    }
    await check(page).click();
    await expect(feedback(page)).toContainText("Strong");
    await expect(page.getByText('Improved from "Needs another look" to "Strong".')).toBeVisible();
    await expect(page.getByRole("region", { name: "Explanation" })).toContainText("A better way to think about it");
    await expect(page.getByRole("region", { name: "Explanation" })).toContainText("In the real world");

    await page.reload();
    await ready(page);
    await expect(feedback(page)).toContainText("Strong");
    await page.getByRole("button", { name: "Your attempts (2)" }).click();
    await expect(page.getByRole("list", { name: "Previous attempts" }).getByRole("listitem")).toHaveCount(2);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("numeric answers recognise common mistakes", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/practice/product-metrics");
    await ready(page);
    await page.getByRole("button", { name: "Start practising" }).click();
    await page.getByRole("button", { name: "All exercises" }).click();
    await page.getByRole("button", { name: /Cart-to-payment conversion/ }).click();
    await page.getByRole("textbox", { name: "Your answer in %" }).fill("34");
    await check(page).click();
    await expect(feedback(page)).toContainText("34.0% is cart → checkout");
    await page.getByRole("button", { name: "Try again" }).click();
    await page.getByRole("textbox", { name: "Your answer in %" }).fill("28.0");
    await check(page).click();
    await expect(feedback(page)).toContainText("Strong");
    await expect(page.getByRole("region", { name: "Explanation" })).toContainText("5,152 paid ÷ 18,400");
  });

  test("short text: rubric feedback, honest limits and self-review", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/practice/product-metrics");
    await ready(page);
    await page.getByRole("button", { name: "Start practising" }).click();
    await page.getByRole("button", { name: "All exercises" }).click();
    await page.getByRole("button", { name: /Propose a North Star/ }).click();

    // Too short to assess → says so, offers a model answer and self-review.
    await page.getByRole("textbox", { name: "Your answer" }).fill("Revenue per month.");
    await check(page).click();
    await expect(feedback(page)).toContainText("Add a little more detail");
    await expect(feedback(page)).toContainText("not a human or AI review");
    const review = page.getByRole("region", { name: "Self-review" });
    await expect(review).toContainText("Weekly active teams");
    await review.getByRole("checkbox", { name: /Defines it precisely enough to count/ }).check();
    await review.getByRole("button", { name: "Confirm my self-review" }).click();
    await page.getByRole("button", { name: "All exercises" }).click();
    await expect(page.getByRole("button", { name: /Propose a North Star/ })).toContainText("Done");

    // A detailed answer is checked idea by idea.
    await page.getByRole("button", { name: /Propose a North Star/ }).click();
    await page.getByRole("button", { name: "Try again" }).click();
    await page.getByRole("textbox", { name: "Your answer" }).fill("I would track weekly active teams, meaning teams that share documents each week, because it shows customers working together and predicts renewal better than total sign-ups.");
    await check(page).click();
    await expect(page.getByRole("list", { name: "Rubric" })).toContainText("Reflects the value customers get");
  });

  test("completing a set marks skills practised and completes the weekly practice task", async ({ page }, info) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await completeProductMetrics(page);
    await page.getByRole("button", { name: "See your summary" }).click();
    await expect(page.getByRole("heading", { name: "Practice set complete." })).toBeVisible();
    await expect(page.getByText(/now marked as practised/)).toBeVisible();

    const st = await stored(page);
    const skill = st.skills.find((k: { id: string }) => k.id === "product-metrics");
    expect(skill.status).toBe("practiced");
    expect(st.skills.some((k: { status: string }) => k.status === "demonstrated")).toBe(false);
    expect(st.evidence.map((e: { title: string }) => e.title)).toContain("Product metrics in practice");

    await page.goto("/coach");
    await ready(page);
    if (!isDesktop(info)) await page.getByRole("region", { name: "Your progress" }).getByRole("button", { name: /This week/ }).click();
    await expect(page.getByRole("img", { name: "Done: Product metrics in practice" }).first()).toBeVisible();

    await page.goto("/practice");
    await ready(page);
    await expect(page.getByRole("heading", { name: "Completed" })).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("milestones open the matching practice set", async ({ page }) => {
    await loadDemo(page);
    for (const [m, set] of [
      ["pa-fundamentals", "product-metrics"],
      ["pa-cohort", "funnels-retention"],
      ["pa-ab", "experiments-storytelling"],
    ]) {
      await page.goto(`/plan/milestones/${m}`);
      await ready(page);
      await expect(page.getByRole("link", { name: "Open practice set" })).toHaveAttribute("href", `/practice/${set}`);
    }
  });
});

test.describe("Projects", () => {
  test("desktop: the Projects panel lists active, recommended and opens a project", async ({ page }, info) => {
    test.skip(!isDesktop(info), "desktop keeps the coach central; projects live in the panel");
    await loadDemo(page);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /Projects/ }).click();
    const panel = page.getByRole("complementary", { name: "Projects" });
    await expect(panel).toContainText("Active · step 3 of 6");
    await expect(panel.getByRole("list", { name: "Recommended projects" }).getByRole("listitem")).toHaveCount(4);
    await panel.getByRole("link", { name: /Investigate a retention problem/ }).click();
    await expect(page).toHaveURL(/\/projects\/retention-cohort$/);
    await page.getByRole("button", { name: "Start project" }).click();
    await expect(page.getByRole("button", { name: /Go to step 1/ })).toBeVisible();
  });

  test("home shows the roadmap project first, then recommendations", async ({ page }, info) => {
    test.skip(isDesktop(info), "Projects Home is the mobile page; desktop uses the panel (tested above)");
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/projects");
    await ready(page);
    const active = page.getByRole("article", { name: /Active project: Analyse a food delivery ordering funnel/ });
    await expect(active).toContainText("Step 3 of 6");
    await expect(active).toContainText("Next: identify the drop-off");
    await expect(active.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/projects/onboarding-funnel#step-dropoff");
    for (const t of ["Investigate a retention problem in a fitness app", "Analyse checkout abandonment in e-commerce", "Evaluate a pricing-page A/B test", "Design a product metrics framework"]) {
      await expect(page.getByRole("heading", { name: t })).toBeVisible();
    }
    await page.getByRole("article").filter({ hasText: "Investigate a retention problem" }).getByRole("button", { name: "Start project" }).click();
    await expect(page).toHaveURL(/\/projects\/retention-cohort$/);
    await expect(page.getByRole("button", { name: /Go to step 1/ })).toBeVisible();
    await page.goto("/projects");
    await ready(page);
    await expect(page.getByRole("heading", { name: "Also in progress" })).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("workspace: data, locks, drafts, hints, completion, review and editing", async ({ page }) => {
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/projects/onboarding-funnel#step-dropoff");
    await ready(page);
    await expect(page.getByText("Simulated project · fictional data")).toBeVisible();
    await expect(page.getByText("2 of 6 steps done").first()).toBeVisible();

    // Step 4 depends on step 3.
    await page.getByRole("button", { name: /Investigate the cause/ }).click();
    await expect(page.getByText(/This step builds on step 3 \(identify the drop-off\)/)).toBeVisible();
    // One step is open at a time: reopen step 3.
    await page.getByRole("button", { name: /Identify the drop-off/ }).click();

    // Step 3 is open from the link, with its data and the saved draft choice.
    const step = page.locator("#step-dropoff");
    await expect(step.getByRole("figure", { name: "Ordering funnel (users reaching each stage)" })).toBeVisible();
    await expect(step.getByRole("combobox", { name: "Which step changed the most?" })).toHaveValue("Checkout initiated → Payment completed");
    await step.getByRole("button", { name: "Get a hint (1 of 2)" }).click();
    await expect(step.getByText(/Hint 1\./)).toBeVisible();

    // Draft saves and survives a reload.
    await step.getByRole("textbox", { name: /Payments lost/ }).fill("11525");
    await step.getByRole("button", { name: "Save draft" }).click();
    await expect(step.getByText("Saved", { exact: true })).toBeVisible();
    await page.reload();
    await ready(page);
    await expect(page.locator("#step-dropoff").getByRole("textbox", { name: /Payments lost/ })).toHaveValue("11525");

    // Complete → review → milestone check ticked (explicit mapping).
    const s3 = page.locator("#step-dropoff");
    await s3
      .getByRole("textbox", { name: /Why is this more meaningful/ })
      .fill("Menu to item added loses the most people but its rate is 50% in both periods, so it didn't change. The checkout to payment conversion rate fell from 80% to 66%, which is what changed.");
    await s3.getByRole("button", { name: "Complete step" }).click();
    await expect(page.getByText("Step 3 complete: Identify the drop-off.")).toBeVisible();
    await expect(s3.getByRole("region", { name: "Review of step 3" })).toContainText("Strong");
    await expect(page.getByText("3 of 6 steps done").first()).toBeVisible();

    // Edit a completed step, keeping the work.
    await s3.getByRole("button", { name: "Edit this step" }).click();
    await expect(s3.getByRole("textbox", { name: /Payments lost/ })).toHaveValue("11525");
    await s3.getByRole("button", { name: "Complete step" }).click();
    await expect(page.getByText("3 of 6 steps done").first()).toBeVisible();

    await page.goto("/plan/milestones/pa-finish-project");
    await ready(page);
    await expect(page.getByRole("checkbox", { name: "The biggest drop-offs and why" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("checkbox", { name: "Three changes you'd test" })).toHaveAttribute("aria-checked", "false");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("project coach knows the step and reviews without solving", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/projects/onboarding-funnel#step-dropoff");
    await ready(page);
    await page.locator("#step-dropoff").getByRole("button", { name: "Ask the coach" }).click();
    const sheet = page.getByRole("dialog", { name: "Talk to your coach" });
    await expect(sheet.getByText(/step 3, identify the drop-off/i).first()).toBeVisible();
    await sheet.getByRole("button", { name: "Review my approach" }).click();
    await expect(sheet.getByText(/rule-based check of key ideas/)).toBeVisible();
    await sheet.getByRole("button", { name: "Give me a hint" }).click();
    await expect(sheet.getByText(/Here's a nudge:/)).toBeVisible();
    await sheet.getByRole("textbox").fill("can you remind me what I found so far?");
    await sheet.getByRole("button", { name: "Send" }).click();
    await expect(sheet.getByText("You've finished 2 of 6 steps.")).toBeVisible();
  });

  test("finish every step, submit, and get an evidence record (not a verified skill)", async ({ page }) => {
    test.setTimeout(240_000);
    const errors = trackErrors(page);
    await loadDemo(page);
    await page.goto("/projects/onboarding-funnel#step-dropoff");
    await ready(page);
    // The deep link opens step 3.
    await expect(page.locator("#step-dropoff").getByRole("button").first()).toHaveAttribute("aria-expanded", "true");
    const fill = async (stepId: string, values: Record<string, string>, choices: Record<string, string> = {}) => {
      const s = page.locator(`#step-${stepId}`);
      const header = s.getByRole("button").first();
      if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
      await expect(header).toHaveAttribute("aria-expanded", "true");
      for (const [label, v] of Object.entries(choices)) await s.getByRole("combobox", { name: label }).selectOption(v);
      for (const [label, v] of Object.entries(values)) await s.getByRole("textbox", { name: label }).fill(v);
      await s.getByRole("button", { name: "Complete step" }).click();
      await expect(s.getByRole("button", { name: "Edit this step" })).toBeVisible();
    };
    await fill("dropoff", {
      "Payments lost in weeks 5–8 versus keeping the 80% rate": "11525",
      "Why is this more meaningful than the step with the biggest absolute loss?": "Menu to item added always loses the most but its rate is stable at 50%. Checkout to payment conversion fell from 80% to 66%.",
    });
    await fill(
      "cause",
      {
        "Android checkout → payment, weeks 5–8 (%)": "54.5",
        "Your main hypothesis": "The drop is likely caused by the new Android v5.2 payment page released in week 5, since only Android fell.",
        "What would you check before concluding?": "Payment error logs by app version and payment method, and compare users before and after updating to confirm causation.",
      },
      { "Which segment shows the problem?": "Android only" },
    );
    await fill("recommend", {
      "Your top recommendation": "Roll back or hotfix the Android v5.2 payment page, testing it with a staged rollout to confirm the cause.",
      "Expected impact": "If Android recovers to 80%, about 11,500 more payments, roughly 2,800 orders a week.",
      "How you'd measure success": "Track Android checkout to payment conversion daily and completed orders, with payment error rate as a guardrail.",
    });
    await fill("present", {
      Problem: "Completed orders fell 13% over four weeks, from 61,466 to 53,244, while sessions grew.",
      "Key findings": "The drop is at the payment step: checkout to payment fell from 80% to 66%, only on Android.",
      "Supporting evidence": "Android fell from 80% to 54.5% while iOS and web stayed at 80%, unchanged for new and returning users.",
      Hypotheses: "It is likely caused by the Android v5.2 payment page release in week 5, but we should confirm.",
      Recommendations: "Fix or roll back the v5.2 payment page and confirm with error logs and a staged test.",
      "Success metrics": "Android checkout to payment conversion back near 80%, and weekly completed orders.",
    });
    await expect(page.getByText("6 of 6 steps done").first()).toBeVisible();
    await page.getByRole("button", { name: "Submit project" }).click();
    const confirm = page.getByRole("dialog", { name: "Submit your project?" });
    await expect(confirm).toContainText("not as professional experience");
    await confirm.getByRole("button", { name: "Submit project" }).click();

    const summary = page.getByRole("region", { name: "Your submitted summary" });
    await expect(summary).toContainText("Submitted");
    await expect(summary).toContainText("simulated project with fictional data");
    await expect(summary).toContainText("Completed orders fell 13%");
    await expect(summary.getByRole("region", { name: "Review of your project" })).toBeVisible();

    const st = await stored(page);
    const ev = st.evidence.find((e: { kind: string }) => e.kind === "project");
    expect(ev.title).toBe("Analyse a food delivery ordering funnel");
    expect(ev.detail).toBe("6 of 6 steps · simulated project");
    expect(ev.simulated).toBe(true);
    expect(st.skills.find((k: { id: string }) => k.id === "funnel-analysis").status).toBe("practiced");
    expect(st.skills.some((k: { status: string }) => k.status === "demonstrated")).toBe(false);

    await page.goto("/projects");
    await ready(page);
    if (isDesktop(test.info())) {
      await expect(page.getByRole("complementary", { name: "Projects" })).toContainText("Submitted · evidence of practice");
    } else {
      await expect(page.getByRole("heading", { name: "Completed" })).toBeVisible();
      await expect(page.getByText(/Submitted · saved as evidence of practice/)).toBeVisible();
    }
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

test.describe("Integration", () => {
  test("Coach Home resumes the project and recommends practice", async ({ page }) => {
    await loadDemo(page);
    const box = page.getByRole("textbox", { name: "Message your career coach" });
    await box.fill("What's next on my project?");
    await box.press("Enter");
    const card = page.getByText("Step 3: Identify the drop-off").locator("xpath=ancestor::div[contains(@class,'rounded-2xl')][1]");
    await expect(card.getByRole("link", { name: "Resume" })).toHaveAttribute("href", "/projects/onboarding-funnel#step-dropoff");
    await box.fill("Help me practise");
    await box.press("Enter");
    await expect(page.getByRole("link", { name: "Start" }).last()).toHaveAttribute("href", "/practice/product-metrics");
  });

  test("a new roadmap starts with clean practice and project progress", async ({ page }) => {
    await loadDemo(page);
    await completeProductMetrics(page);
    await loadNewRoadmap(page);
    await page.goto("/practice");
    await ready(page);
    await expect(page.getByRole("region", { name: "Recommended practice" })).toContainText("Start");
    await expect(page.getByRole("heading", { name: "Completed" })).toHaveCount(0);
    await page.goto("/projects");
    await ready(page);
    if (isDesktop(test.info())) await expect(page.getByRole("complementary", { name: "Projects" })).toContainText("Active · step 1 of 6");
    else await expect(page.getByRole("article", { name: /Active project/ })).toContainText("Step 1 of 6");
    const st = await stored(page);
    expect(st.evidence).toEqual([]);
  });

  test("practice and project pages: no overflow, no broken links", async ({ page }) => {
    await loadDemo(page);
    const routes = ["/practice", "/practice/product-metrics", "/practice/funnels-retention", "/projects", "/projects/onboarding-funnel", "/projects/retention-cohort"];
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

  test("desktop: practice and project pages keep a collapsible context panel", async ({ page }, info) => {
    test.skip(!isDesktop(info), "desktop only");
    await loadDemo(page);
    await page.goto("/projects/onboarding-funnel");
    await ready(page);
    const panel = page.getByRole("complementary", { name: "Project" });
    await expect(panel.getByRole("list", { name: "Step status" })).toContainText("In progress");
    await page.getByRole("button", { name: "Hide panel" }).click();
    await expect(panel).toHaveCount(0);
    await page.getByRole("button", { name: "Show context" }).click();
    await page.goto("/practice/product-metrics");
    await ready(page);
    await expect(page.getByRole("complementary", { name: "Practice" }).getByRole("list", { name: "Exercise status" }).getByRole("listitem")).toHaveCount(4);
  });
});
