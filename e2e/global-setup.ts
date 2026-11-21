import type { FullConfig } from "@playwright/test";

/**
 * The dev server compiles each route on first request. Many parallel workers hitting
 * uncompiled routes at once on a cold cache occasionally trips a dev-server race
 * ("Unexpected end of JSON input"). Compile the routes once, one at a time, first.
 * (Not needed against a production build, where everything is prebuilt.)
 */
const ROUTES = [
  "/", "/dev/demo", "/dev/ui", "/start", "/start/chat", "/start/snapshot", "/explore", "/explore/product-analyst",
  "/goal", "/roadmap/new", "/coach", "/plan", "/plan/milestones/pa-fundamentals", "/practice", "/practice/product-metrics",
  "/projects", "/projects/onboarding-funnel", "/projects/onboarding-funnel/review", "/review/weekly", "/career",
  "/career/assets/onboarding-funnel", "/api/ai/status",
];
const AI_ROUTES = ["/dev/demo", "/coach", "/plan", "/plan/milestones/pa-fundamentals", "/practice/product-metrics", "/projects", "/projects/onboarding-funnel", "/projects/onboarding-funnel/review", "/api/ai/status", "/api/ai/telemetry"];

export default async function globalSetup(config: FullConfig) {
  if (process.env.PW_PROD) return;
  const base = (name: string) => config.projects.find((p) => p.name === name)?.use.baseURL;
  const warm = async (url: string | undefined, routes: string[]) => {
    if (!url) return;
    for (const r of routes) await (await fetch(url + r)).text();
    // Compile the POST handlers too (an empty body is rejected, which is fine).
    for (const r of ["/api/ai/coach", "/api/ai/evaluate", "/api/ai/review"]) await (await fetch(url + r, { method: "POST", body: "{}" })).text();
  };
  await warm(base("mobile"), ROUTES);
  await warm(base("ai-mobile"), AI_ROUTES);
}
