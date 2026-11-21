# CareerAI

Mobile-first AI career companion. Design source of truth: the 19-screen prototype canvas (see `docs/PHASE-0-PLAN.md`).

## Setup

```bash
npm install
cp .env.example .env.local   # add OPENAI_API_KEY for the real AI coach (server-side only)
npm run dev                  # http://localhost:3000
```

Without `OPENAI_API_KEY`, development runs the **scripted demo coach**, clearly labelled "Demo mode" in the
UI. Production without a key shows that the AI coach isn't connected; it never silently falls back.
All AI configuration (model, reasoning effort, limits, timeouts, pricing, telemetry) is in `.env.example`.
Architecture: `docs/ai-architecture.md`. Evaluation: `docs/ai-evaluation.md`.

## Commands

```bash
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint
npm run test:e2e   # all Playwright projects (see below); starts the app servers and a fake OpenAI API
PW_PROD=1 npx playwright test   # same, against a production build (run `npm run build` first)

# Optional, costs money: live AI quality evaluation → docs/ai-eval-results/<date>.md
CAREERAI_EVAL_LIVE=1 OPENAI_API_KEY=sk-… npx playwright test --project=ai-evals
```

Playwright projects: `mobile` (390×844), `mobile-360` (360×740), `desktop` (1440×900) run the product in demo
mode; `ai-mobile`, `ai-mobile-360`, `ai-desktop` run the real OpenAI provider against a local fake OpenAI
Responses API (`e2e/fake-openai/server.mjs`; no key, no cost); `unit` tests the AI layer without a browser;
`ai-evals` is the optional live evaluation (skipped unless enabled).

`/dev/ui` (dev only) is a gallery of the shared components.

`/dev/demo` loads the demo journey ("Aarushi, week 2"), a fresh Product Analyst roadmap for a user who
hasn't mentioned SQL (useful for testing skips), or resets to a brand-new user. New users never
receive demo data; the demo is only loaded from this page. Returning users can also start over from Welcome.

## Structure

```
src/
  app/(journey)/     first-run screens 01–08 (single column)
  app/(workspace)/   workspace screens 09–18; desktop layout = prototype 19
  components/ui/     design-system primitives (Button, Sheet, CheckRow, ProgressSegments…)
  components/chat/   MessageList, Composer, SuggestionChips, ActionCard, CoachSheet, useCoachThread
  components/layout/ AppShell, MobileTabBar, DesktopSidebar, ContextPanel, DesktopCoach
  domain/            types + pure selectors (all derived progress comes from here)
  data/              typed mock content + seed state (fresh / demo "Aarushi, week 2")
  services/coach/    CoachService interface; the client implementation calls /api/ai/coach. Scripts = demo mode
  services/ai/       browser → CareerAI API client (never talks to an AI provider directly)
  server/ai/         server-only AI layer: config, context builder, policy, orchestrators, OpenAI provider,
                     telemetry, safeguards (see docs/ai-architecture.md)
  app/api/ai/        route handlers: coach, evaluate, review, onboarding, paths, status, telemetry
  store/             Zustand store (single source of truth, persisted to localStorage)
```

Rules of thumb:
- Shared progress (tasks, hours, milestones, project steps, skills, coach threads) lives only in the store.
  Screens derive numbers through `src/domain/selectors.ts`.
- Skills are `reported` / `developing` / `practiced` / `demonstrated`; only submitted work that passes the
  AI-review evidence rules (`src/features/review/evidence.ts`) makes a skill demonstrated.
- UI never imports mock data for user state, and talks to the coach only through `CoachService`.
- Weekly tasks, the current week and all progress are derived (`src/domain/selectors.ts`) from milestone
  status and pace via one scheduler (`src/features/plan/schedule.ts`); nothing is stored twice.
- The coach can only *propose* plan changes (`PlanAction`, shaped like a tool call). The user confirms;
  `src/features/plan/actions.ts` previews and applies them, and the plan screens use the same functions.
- Practice and project content is static (`src/data/practice/`, `src/data/projects/`); progress (attempts,
  hints, saved step answers, submissions, AI reviews) and evidence records live in the store. Choice and
  numeric answers are checked instantly by answer keys; written answers are evaluated by the AI against each
  exercise's own rubric (rule-based in demo mode), with an honest self-review fallback.
- Skills: `reported` → `developing` → `practiced` (completed practice or a submitted simulated project) →
  `demonstrated` (submitted, complete project; every required rubric dimension rated strong by the AI review
  with quotes verified against the user's own work). AI-reviewed evidence is labelled as such; it is not
  employer verification.
- The AI never changes state. It returns text, link suggestions and *proposed* plan actions; the server
  validates them against the plan rules, the browser re-checks them, and only a user's confirmation applies them.
