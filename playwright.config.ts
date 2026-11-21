import { defineConfig, devices } from "@playwright/test";

/**
 * Three servers:
 *  - the app in demo AI mode (scripted coach) for the Phase 1–4 suites       → :3100 (prod :3200)
 *  - a fake OpenAI Responses API (no key, no cost)                           → :3999
 *  - the app in real "openai" mode, pointed at the fake API, for AI suites   → :3110 (prod :3210)
 * PW_PROD=1 runs both apps from the production build (`next build` first).
 */
const PROD = !!process.env.PW_PROD;
const PORT = PROD ? 3200 : 3100;
const AI_PORT = PROD ? 3210 : 3110;
const FAKE_PORT = 3999;
export const FAKE_OPENAI = `http://localhost:${FAKE_PORT}`;
export const TEST_OPENAI_KEY = "sk-test-careerai-NOT-A-REAL-KEY-7f3a";

const mobile = { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const mobile360 = { ...devices["Desktop Chrome"], viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const desktop = { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } };
const NOT_APP = ["**/ai/**", "**/unit/**", "**/evals/**"];

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  // Generous: the dev server compiles each route on first visit.
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile", testIgnore: NOT_APP, use: mobile },
    // Narrow phones: the coaching and practice journeys also run at 360px.
    { name: "mobile-360", testMatch: /(coaching|practice-projects)\.spec\.ts/, testIgnore: NOT_APP, use: mobile360 },
    { name: "desktop", testIgnore: NOT_APP, use: desktop },
    // AI integration through the real OpenAI provider against the fake API.
    { name: "ai-mobile", testDir: "./e2e/ai", use: { ...mobile, baseURL: `http://localhost:${AI_PORT}` } },
    { name: "ai-mobile-360", testDir: "./e2e/ai", use: { ...mobile360, baseURL: `http://localhost:${AI_PORT}` } },
    { name: "ai-desktop", testDir: "./e2e/ai", use: { ...desktop, baseURL: `http://localhost:${AI_PORT}` } },
    // Deterministic tests of the AI layer (context, validation, actions, evidence, telemetry, limits).
    { name: "unit", testDir: "./e2e/unit" },
    // Optional live quality evaluation (costs money): CAREERAI_EVAL_LIVE=1 OPENAI_API_KEY=… --project=ai-evals
    { name: "ai-evals", testDir: "./e2e/evals" },
  ],
  webServer: [
    {
      command: PROD ? `npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
      url: `http://localhost:${PORT}/coach`,
      reuseExistingServer: true,
      timeout: 120_000,
      // Demo mode explicitly: the scripted coach the Phase 1–4 suites were written against.
      env: { CAREERAI_AI_MODE: "mock", CAREERAI_RATE_LIMIT_PER_MINUTE: "100000" },
    },
    {
      command: `node e2e/fake-openai/server.mjs`,
      url: `${FAKE_OPENAI}/health`,
      reuseExistingServer: true,
      timeout: 20_000,
      env: { FAKE_OPENAI_PORT: String(FAKE_PORT), FAKE_OPENAI_KEY: TEST_OPENAI_KEY },
    },
    {
      command: PROD ? `npx next start -p ${AI_PORT}` : `npx next dev -p ${AI_PORT}`,
      url: `http://localhost:${AI_PORT}/api/ai/status`,
      reuseExistingServer: true,
      timeout: 180_000,
      env: {
        ...(PROD ? {} : { CAREERAI_DIST_DIR: ".next-ai" }),
        CAREERAI_AI_MODE: "openai",
        OPENAI_API_KEY: TEST_OPENAI_KEY,
        OPENAI_BASE_URL: `${FAKE_OPENAI}/v1`,
        CAREERAI_MODEL: "fake-model-1",
        CAREERAI_PRICING: JSON.stringify({ "fake-model-1": { input: 2, cachedInput: 0.1, output: 10 } }),
        CAREERAI_MAX_RETRIES: "0",
        CAREERAI_REQUEST_TIMEOUT_MS: "4000",
        CAREERAI_REVIEW_TIMEOUT_MS: "4000",
        CAREERAI_RATE_LIMIT_PER_MINUTE: "100000",
      },
    },
  ],
});
