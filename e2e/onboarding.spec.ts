import { expect, test, type Page } from "@playwright/test";
import {
  beginJourney,
  coachReplied,
  expectNoHorizontalOverflow,
  loadDemo,
  ready,
  resetToNewUser,
  tapReply,
  trackErrors,
  typeReply,
} from "./helpers";

/** Messages in the visible conversation (hidden, preserved routes are excluded). */
const convo = (page: Page) => page.locator("section[aria-label='Getting to know you'] [aria-live='polite']");
const lastCoachLine = (page: Page) => convo(page).locator("p").last();
const facts = (page: Page) => page.getByRole("list", { name: "What I've noted" });

/** A stuck data analyst who wants product analytics, with ~5 hrs/week (free text + suggestions). */
async function stuckAnalystToSnapshot(page: Page) {
  await beginJourney(page, /I'm feeling stuck/);
  await expect(page).toHaveURL(/\/start\/chat$/);
  await expect(lastCoachLine(page)).toHaveText("Let's start with your current work. What do you do?");
  await typeReply(page, "I'm a data analyst at a fintech, about 2 years now");
  await tapReply(page, "Mostly reporting, data cleaning and manual work");
  await tapReply(page, "Too much repetitive work");
  await tapReply(page, "Earn more");
  await tapReply(page, "Product analytics");
  await tapReply(page, "About 5 hours");
  await expect(page.getByRole("link", { name: "See what I understood" })).toBeVisible();
}

test.describe("new user vs demo", () => {
  test("a new user starts clean; the demo only loads explicitly", async ({ page }) => {
    const errors = trackErrors(page);
    await resetToNewUser(page);
    await expect(page.getByRole("link", { name: /Start my career journey/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Continue my journey/ })).toHaveCount(0);

    // Visiting the workspace as a new user shows no demo data.
    await page.goto("/coach");
    await ready(page);
    await expect(page.getByText("Aarushi")).toHaveCount(0);
    await expect(page.getByText(/Product Analyst/)).toHaveCount(0);

    await loadDemo(page);
    await expect(page.getByText(/Aarushi/).first()).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("reset from Welcome clears the journey (with confirmation)", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/");
    await ready(page);
    await expect(page.getByRole("link", { name: /Continue my journey/ })).toHaveAttribute("href", "/coach");
    await page.getByRole("button", { name: "Start a new journey" }).click();
    await page.getByRole("button", { name: "Keep my journey" }).click();
    await expect(page.getByRole("link", { name: /Continue my journey/ })).toBeVisible();
    await page.getByRole("button", { name: "Start a new journey" }).click();
    await page.getByRole("button", { name: "Start over" }).click();
    await expect(page).toHaveURL(/\/start$/);
    for (const r of await page.getByRole("radio").all()) await expect(r).toHaveAttribute("aria-checked", "false");
    await page.goto("/start/snapshot");
    await ready(page);
    await expect(page.getByRole("heading", { name: "Your snapshot starts with a short conversation." })).toBeVisible();
  });
});

test.describe("career situation", () => {
  test("Welcome CTA leads to situation selection; the choice is saved", async ({ page }) => {
    await resetToNewUser(page);
    await page.getByRole("link", { name: /Start my career journey/ }).click();
    await expect(page).toHaveURL(/\/start$/);
    const cont = page.getByRole("button", { name: "Continue" });
    await expect(cont).toBeDisabled();
    await page.getByRole("radio", { name: /I'm exploring career options/ }).click();
    await expect(page.getByText("We'll look at your strengths first, then the options.")).toBeVisible();
    await expect(cont).toBeEnabled();
    await page.reload();
    await ready(page);
    await expect(page.getByRole("radio", { name: /I'm exploring career options/ })).toHaveAttribute("aria-checked", "true");
  });

  const OPENINGS: [RegExp, RegExp, string][] = [
    [/I'm new to working/, /You said you're new to working/, "Let's start with your first job. What's your role?"],
    [/I'm feeling stuck/, /You said you're feeling stuck/, "Let's start with your current work. What do you do?"],
    [/I'm exploring career options/, /You're exploring your options/, "Let's start with your current work. What do you do?"],
    [/I know what I want to become/, /You already know what you want to become/, "What role are you aiming for?"],
    [/I'm preparing for a job switch/, /You're getting ready for a job switch/, "Let's start with your current work. What do you do?"],
  ];
  for (const [situation, opening, firstQuestion] of OPENINGS) {
    test(`situation ${situation.source} drives the conversation`, async ({ page }) => {
      await beginJourney(page, situation);
      await expect(convo(page).getByText(opening)).toBeVisible();
      await expect(convo(page).getByText(/feeling stuck/)).toHaveCount(situation.source.includes("stuck") ? 1 : 0);
      await expect(lastCoachLine(page)).toHaveText(firstQuestion);
    });
  }

  test("different situations ask different follow-ups", async ({ page }) => {
    // Same answers, different situation → different third question.
    await beginJourney(page, /I'm feeling stuck/);
    await tapReply(page, "Data Analyst");
    await tapReply(page, "About 2 years");
    await tapReply(page, "Mostly reporting, data cleaning and manual work");
    await expect(lastCoachLine(page)).toHaveText("What's making you feel stuck right now?");

    await beginJourney(page, /I'm exploring career options/);
    await tapReply(page, "Data Analyst");
    await tapReply(page, "About 2 years");
    await expect(lastCoachLine(page)).toHaveText("Which tools or skills do you use most in your work?");
  });

  test("'I just want to talk' goes straight to the coach, with an opt-in snapshot", async ({ page }) => {
    const errors = trackErrors(page);
    await beginJourney(page, /I just want to talk/);
    await expect(page).toHaveURL(/\/coach$/);
    await expect(page.getByText("Your coach is ready. No agenda, just talk. What's on your mind?")).toBeVisible();
    await page.getByRole("button", { name: "I'm not sure what I want" }).click();
    await coachReplied(page);
    await expect(page.getByText(/Want to build your career snapshot\?/)).toBeVisible();
    await page.getByRole("link", { name: "Start", exact: true }).click();
    await expect(page).toHaveURL(/\/start\/chat$/);
    await expect(convo(page).getByText("Happy to build your career snapshot. A few quick questions, one at a time. Skip anything you like.")).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

test.describe("conversational discovery", () => {
  test("free text is understood and known facts aren't asked again", async ({ page }) => {
    await beginJourney(page, /I'm feeling stuck/);
    await typeReply(page, "I'm a data analyst at a fintech, about 2 years now");
    // Experience was in the answer, so the coach moves on to the day-to-day question.
    await expect(lastCoachLine(page)).toHaveText("What does a typical day look like for you? Where does most of your time actually go?");
    await expect(facts(page)).toContainText("Data Analyst");
    await expect(facts(page)).toContainText("2 years experience");
    await expect(facts(page)).toContainText("Fintech");
  });

  test("skip, change my answer, and asking the coach a question", async ({ page }) => {
    await beginJourney(page, /I'm feeling stuck/);
    await tapReply(page, "Data Analyst");

    // Skip
    await tapReply(page, "Skip this one");
    await expect(convo(page).getByText("No problem, we can come back to that whenever you like.")).toBeVisible();
    await expect(lastCoachLine(page)).toHaveText(/typical day/);

    // Interrupt with a question: answered, then the question is asked again
    await typeReply(page, "Why do you need to know this?");
    await expect(convo(page).getByText(/So the plan fits your real situation/)).toBeVisible();
    await expect(lastCoachLine(page)).toHaveText(/^Back to you: what does a typical day look like/);

    // Answer, then change it
    await tapReply(page, "Mostly ad-hoc requests from other teams");
    await expect(facts(page)).toContainText("Mostly ad-hoc requests");
    await page.getByRole("button", { name: "Change my answer" }).click();
    await expect(facts(page)).not.toContainText("Mostly ad-hoc requests");
    await expect(lastCoachLine(page)).toHaveText(/typical day/);
    await tapReply(page, "A mix of reporting and real analysis");
    await expect(facts(page)).toContainText("A mix of reporting");
  });

  test("users can stop early once the essentials are known", async ({ page }) => {
    await beginJourney(page, /I'm exploring career options/);
    await tapReply(page, "Data Analyst");
    await expect(page.getByRole("button", { name: "That's enough for now" })).toHaveCount(0);
    await tapReply(page, "1–2 years");
    await tapReply(page, "Excel and SQL");
    await tapReply(page, "That's enough for now");
    await expect(convo(page).getByText(/I've got enough to start/)).toBeVisible();
    await expect(page.getByRole("link", { name: "See what I understood" })).toBeVisible();
  });

  test("refresh keeps the conversation and the profile", async ({ page }) => {
    await beginJourney(page, /I'm feeling stuck/);
    await tapReply(page, "Data Analyst");
    await tapReply(page, "About 2 years");
    await page.reload();
    await ready(page);
    await expect(convo(page).getByText("About 2 years", { exact: true })).toBeVisible();
    await expect(lastCoachLine(page)).toHaveText(/typical day/);
    await expect(facts(page)).toContainText("About 2 years");
  });
});

test.describe("snapshot, exploration, goal and roadmap", () => {
  test("snapshot reflects the conversation and is editable", async ({ page }) => {
    const errors = trackErrors(page);
    await stuckAnalystToSnapshot(page);
    await page.getByRole("link", { name: "See what I understood" }).click();
    await expect(page).toHaveURL(/\/start\/snapshot$/);
    const main = page.locator("section[aria-label='Career snapshot']");
    await expect(main.getByText("Data Analyst", { exact: true })).toBeVisible();
    await expect(main.getByText("2 years of experience · Fintech")).toBeVisible();
    await expect(main.getByText("Too much repetitive work")).toBeVisible();
    await expect(main.getByText("Higher earning potential")).toBeVisible();
    await expect(main.getByText("Self-reported")).toBeVisible();
    // Inferred view is labelled as such.
    await expect(main.getByText("What I think")).toBeVisible();
    await expect(main.getByText("My read, not a fact. Tell me if it's off.")).toBeVisible();

    // Edit: change role, add a skill, remove a want — and it survives a refresh.
    await page.getByRole("button", { name: "Edit" }).click();
    await page.getByRole("textbox", { name: "Role" }).fill("Senior Data Analyst");
    await page.getByRole("textbox", { name: "Add a skill" }).fill("SQL");
    await page.getByRole("button", { name: "Add" }).last().click();
    await page.getByRole("button", { name: "Remove Higher earning potential" }).click();
    await page.getByRole("button", { name: "Done" }).click();
    await page.reload();
    await ready(page);
    await expect(main.getByText("Senior Data Analyst", { exact: true })).toBeVisible();
    await expect(main.getByText("SQL", { exact: true })).toBeVisible();
    await expect(main.getByText("Higher earning potential")).toHaveCount(0);

    // Talk about it
    await page.getByRole("button", { name: "Talk about this" }).click();
    const sheet = page.getByRole("dialog", { name: "Talk to your coach" });
    await sheet.getByRole("button", { name: "Is it bad that I feel behind?" }).click();
    await expect(sheet.getByText(/2 years in, most people are still working out/)).toBeVisible();
    await page.keyboard.press("Escape");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("paths are personalised, comparable and discussable; goal → roadmap → coach", async ({ page }) => {
    const errors = trackErrors(page);
    await stuckAnalystToSnapshot(page);
    await page.goto("/explore");
    await ready(page);

    // Three recommendations, Product Analyst strongest for this profile.
    const cards = page.locator("article").filter({ visible: true });
    await expect(cards).toHaveCount(3);
    await expect(cards.first().getByRole("heading", { level: 2 })).toHaveText("Product Analyst");
    await expect(cards.first().getByText("Strongest fit")).toBeVisible();
    await expect(cards.first().getByText(/You said you're curious about product analytics/)).toBeVisible();
    await expect(cards.first().getByText(/Learning investment \(estimate\)/)).toBeVisible();

    // More paths → ask the coach about one.
    await page.getByRole("button", { name: "Explore more paths" }).click();
    await page.getByRole("button", { name: "Ask your coach about BI Analyst" }).click();
    const more = page.getByRole("dialog", { name: "Talk to your coach" });
    await more.getByRole("button", { name: "What does a typical week look like?" }).click();
    await expect(more.getByText(/BI analysts design dashboards/)).toBeVisible();
    await page.keyboard.press("Escape");

    // Path detail: personalised, compare, coach.
    await page.getByRole("link", { name: "See the full path" }).click();
    await expect(page).toHaveURL(/\/explore\/product-analyst$/);
    await expect(page.getByRole("heading", { level: 1, name: "Product Analyst" })).toBeVisible();
    await expect(page.getByText("Transition (estimate)")).toBeVisible();
    await expect(page.getByText(/In reality:/)).toBeVisible();
    await page.getByRole("button", { name: /Compare with/ }).click();
    await expect(page.getByText("Core question")).toBeVisible();
    await page.getByRole("button", { name: "Ask my coach" }).click();
    const sheet = page.getByRole("dialog", { name: "Talk to your coach" });
    await sheet.getByRole("button", { name: "Do I need to know Python?" }).click();
    await expect(sheet.getByText(/Not to start/)).toBeVisible();
    await page.keyboard.press("Escape");

    // Goal → roadmap generation
    await page.getByRole("button", { name: "Choose this path" }).click();
    await expect(page).toHaveURL(/\/goal$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Let's work towards becoming a Product Analyst.");
    await page.getByRole("button", { name: "This is my current career goal" }).click();
    await expect(page).toHaveURL(/\/roadmap\/new$/);
    await expect(page.getByRole("heading", { name: "Building a roadmap around you…" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your path to Product Analyst" })).toBeVisible({ timeout: 8000 });

    // This user never mentioned SQL, so the roadmap starts with SQL foundations: 48 hrs → 10 weeks at 5.
    const summary = page.locator("span[aria-live='polite']").filter({ hasText: "weeks at" });
    await expect(summary).toHaveText("10 weeks at 5 hrs a week");
    await expect(page.getByText(/starts with SQL foundations because you haven't mentioned using SQL fundamentals/)).toBeVisible();
    await expect(page.getByRole("button", { name: /SQL foundations/ })).toBeVisible();

    // Learning hours change the timeline, and it persists.
    await page.getByRole("button", { name: "Adjust" }).click();
    await page.getByRole("radio", { name: "8 hrs" }).click();
    await expect(summary).toHaveText("6 weeks at 8 hrs a week");
    await page.getByRole("radio", { name: "3 hrs" }).click();
    await expect(summary).toHaveText("16 weeks at 3 hrs a week");
    await page.reload();
    await ready(page);
    await expect(summary).toHaveText("16 weeks at 3 hrs a week");
    await expect(page.getByRole("heading", { name: "Building a roadmap around you…" })).toHaveCount(0);

    // Phase detail includes skills, resources, milestones, done-when.
    await expect(page.getByText("Skills you'll build")).toBeVisible();
    await expect(page.getByText("Milestones")).toBeVisible();
    await expect(page.getByText("Done when")).toBeVisible();

    await page.getByRole("link", { name: "Start my roadmap" }).click();
    await expect(page).toHaveURL(/\/coach$/);
    await expect(page.getByText(/Your roadmap to Product Analyst is ready/)).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("recommendations follow the profile, not a fixed persona", async ({ page }) => {
    await beginJourney(page, /I know what I want to become/);
    await tapReply(page, "Data science");
    await tapReply(page, "Software Engineer");
    await tapReply(page, "3+ years");
    await tapReply(page, "Some SQL or Python");
    await tapReply(page, "That's enough for now");
    await page.goto("/explore");
    await ready(page);
    const first = page.locator("article").filter({ visible: true }).first();
    await expect(first.getByRole("heading", { level: 2 })).toHaveText("Data Scientist");
    await expect(page.getByText(/three directions that build on your experience as a Software Engineer/i)).toBeVisible();
  });

  test("changing goal warns before replacing the roadmap", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/explore/business-analyst");
    await ready(page);
    await page.getByRole("button", { name: "Choose this path" }).click();
    await expect(page.getByRole("note")).toHaveText(/This replaces your current goal \(Product Analyst\)/);
    await page.getByRole("link", { name: "I'm still exploring" }).click();
    await expect(page).toHaveURL(/\/explore$/);
  });
});

test.describe("layout and links", () => {
  test("journey screens: no overflow, no broken links", async ({ page }) => {
    await loadDemo(page);
    const routes = ["/", "/start", "/start/chat", "/start/snapshot", "/explore", "/explore/product-analyst", "/explore/business-analyst", "/explore/data-scientist", "/goal", "/roadmap/new"];
    const hrefs = new Set<string>();
    for (const r of routes) {
      await page.goto(r);
      await ready(page);
      await expectNoHorizontalOverflow(page);
      for (const a of await page.locator("a[href^='/']").filter({ visible: true }).all()) hrefs.add((await a.getAttribute("href"))!);
    }
    for (const h of hrefs) {
      await page.goto(h);
      await expect(page.getByRole("heading", { name: "I couldn't find that page." }), `broken link ${h}`).toHaveCount(0);
    }
  });

  test("journey column is centred on desktop; mobile fills the screen", async ({ page }, info) => {
    await resetToNewUser(page);
    const box = await page.locator("main").first().boundingBox();
    if (info.project.name === "desktop") {
      expect(box!.width).toBeLessThanOrEqual(480);
      expect(box!.x).toBeGreaterThan(400);
    } else {
      expect(box!.width).toBe(390);
    }
  });
});
