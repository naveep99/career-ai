/**
 * AI-led onboarding and Explore through the real OpenAI provider, pointed at the fake OpenAI server.
 * The chat and the path cards look exactly as in demo mode; only the words come from the "AI".
 */
import { expect, test, type Page } from "@playwright/test";
import { beginJourney, ready, trackErrors } from "../helpers";

const FAKE = "http://localhost:3999";
const KEY = "sk-test-careerai-NOT-A-REAL-KEY-7f3a";

type FakeRequest = { auth: boolean; body: { input: string; text: { format: { name: string } } } };

async function received(name: string, marker = ""): Promise<FakeRequest> {
  let found: FakeRequest | undefined;
  await expect
    .poll(async () => {
      const all = (await (await fetch(`${FAKE}/__requests`)).json()) as FakeRequest[];
      found = all.reverse().find((r) => r.body.text?.format?.name === name && r.body.input.includes(marker));
      return !!found;
    })
    .toBe(true);
  return found!;
}

const convo = (page: Page) => page.locator("section[aria-label='Getting to know you'] [aria-live='polite']");
const lastCoachLine = (page: Page) => convo(page).locator("p").last();
const facts = (page: Page) => page.getByRole("list", { name: "What I've noted" });
const tag = () => Math.random().toString(36).slice(2, 8);
const typing = (page: Page) => page.getByRole("status", { name: "Coach is typing" });
const coachCount = (page: Page) => convo(page).locator("p").count();

/** Send a reply and wait for the coach's answer (the fake AI is fast: don't require seeing the typing dots). */
async function reply(page: Page, act: () => Promise<void>) {
  const before = await coachCount(page);
  await act();
  await expect.poll(() => coachCount(page)).toBeGreaterThan(before + 1);
  await expect(typing(page)).toHaveCount(0, { timeout: 15_000 });
}
const tapReply = (page: Page, label: string) => reply(page, () => page.getByRole("button", { name: label, exact: true }).click());
const typeReply = (page: Page, text: string) =>
  reply(page, async () => {
    const box = page.getByRole("textbox", { name: "Message your coach" });
    await box.fill(text);
    await box.press("Enter");
  });

test("onboarding is an AI chat with the same screen: options, typing, skip, change, enough for now", async ({ page }) => {
  const errors = trackErrors(page);
  const outbound: string[] = [];
  page.on("request", (r) => outbound.push(r.url()));

  await beginJourney(page, /I'm feeling stuck/);
  await expect(page).toHaveURL(/\/start\/chat$/);
  await expect(convo(page).getByText("FAKE-AI welcome.")).toBeVisible();
  await expect(lastCoachLine(page)).toHaveText("FAKE-AI question about role?");
  await expect(page.getByRole("button", { name: "FAKE role one", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Skip this one" })).toBeVisible();

  // Free text → the AI's acknowledgement and next question; facts in the profile strip.
  const t = tag();
  await typeReply(page, `Data Analyst ${t}`);
  await expect(convo(page).getByText("FAKE-AI noted your role.")).toBeVisible();
  await expect(lastCoachLine(page)).toHaveText("FAKE-AI question about experience?");
  await expect(facts(page).getByText(`Data Analyst ${t}`)).toBeVisible();
  const req = await received("onboarding_turn", t);
  expect(req.auth).toBe(true);
  expect(req.body.input).toContain("## Questions still open (choose nextSlot from these)");
  expect(req.body.input).not.toContain(KEY);

  // Tap an option, then change it: the same options come back.
  await tapReply(page, "FAKE experience one");
  await expect(lastCoachLine(page)).toHaveText("FAKE-AI question about dayToDay?");
  await page.getByRole("button", { name: "Change my answer" }).click();
  await expect(page.getByRole("button", { name: "FAKE experience one", exact: true })).toBeVisible();
  await tapReply(page, "FAKE experience two");

  // Skip.
  await tapReply(page, "Skip this one");
  await expect(convo(page).getByText("FAKE-AI: No problem.")).toBeVisible();
  await expect(lastCoachLine(page)).toHaveText("FAKE-AI question about frustrations?");

  // The AI fails on this turn: the scripted coach answers it and the chat carries on.
  await typeReply(page, "[fail-500] too much repetitive reporting");
  await expect(lastCoachLine(page)).toHaveText("What would you ideally want to be doing?");

  // Asking a question keeps the same question open.
  await typeReply(page, "Why do you need to know this?");
  await expect(convo(page).getByText("FAKE-AI answers your question.")).toBeVisible();

  // Enough for now → snapshot.
  await tapReply(page, "That's enough for now");
  await expect(page.getByRole("link", { name: "See what I understood" })).toBeVisible();

  expect(outbound.some((u) => u.startsWith(FAKE))).toBe(false);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Explore cards are ranked and worded by the AI; numbers stay computed", async ({ page }) => {
  const errors = trackErrors(page);
  await beginJourney(page, /I'm feeling stuck/);
  await expect(lastCoachLine(page)).toHaveText("FAKE-AI question about role?");
  await typeReply(page, `Data Analyst ${tag()}`);
  await tapReply(page, "FAKE experience one");
  await tapReply(page, "FAKE dayToDay one");
  await tapReply(page, "That's enough for now");

  await page.goto("/explore");
  await ready(page);
  const cards = page.locator("article").filter({ visible: true });
  await expect(cards).toHaveCount(3);
  const names: Record<string, string> = { "product-analyst": "Product Analyst", "business-analyst": "Business Analyst", "data-scientist": "Data Scientist" };
  const first = cards.first();
  await expect(first.getByText("Strongest fit")).toBeVisible();
  const why = (await first.getByText(/FAKE-AI why [\w-]+ fits you\./).textContent()) ?? "";
  const id = why.match(/why ([\w-]+) fits/)![1];
  await expect(first.getByRole("heading", { level: 2 })).toHaveText(names[id]);
  for (let i = 0; i < 3; i++) await expect(cards.nth(i).getByText(/FAKE-AI why [\w-]+ fits you\./)).toBeVisible();
  await expect(first.getByText(/Learning investment \(estimate\)/)).toBeVisible();

  const req = await received("path_insights");
  expect(req.auth).toBe(true);
  expect(req.body.input).toContain("## Career paths to rank (use these ids)");

  // The path detail screen agrees with the list.
  await first.getByRole("link", { name: "See the full path" }).click();
  await expect(page.getByRole("heading", { level: 1, name: names[id] })).toBeVisible();
  await expect(page.getByText("Strongest fit for you")).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});
