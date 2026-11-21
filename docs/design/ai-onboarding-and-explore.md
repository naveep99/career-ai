# Design: AI-led onboarding chat and Explore paths

Status: **Approved and implemented**
Branch: `claude/clever-volta-dmoeq3` (never `main`)
Scope: `/start/chat` (prototype 03) and `/explore` (prototype 05), with `/explore/[pathId]` and `/goal` kept consistent.

This document is written so that an agent (or a person) can implement it without re-deriving anything. Every file, type and rule it relies on already exists in the repo unless marked **new**.

---

## 1. Goal

Replace the scripted onboarding conversation and the rule-based "Explore career paths" text with OpenAI calls, **without changing any UI**.

What the user sees stays exactly the same:

- `/start` still asks "Where are you in your career right now?". Picking a situation still opens the chat.
- The chat still shows short coach bubbles, one question at a time, a row of tappable reply options, a text box, **Skip this one**, and **That's enough for now** (once enough is known).
- "Your profile so far" chips, **Change my answer**, and the **Your career snapshot is ready → See what I understood** card behave as they do today.
- `/explore` still shows the same three path cards with the same fields: tag, name, difficulty bars, summary, **Why it may fit**, learning-investment estimate, the "You already bring" / "You'd develop" lists, example work, and the buttons.

What changes:

- Each onboarding turn's words, reply options and the facts pulled from the user's answer come from the AI.
- The Explore cards' **order**, **tag** and **Why it may fit** sentence come from the AI.

## 2. Non-goals

- No new screens, layouts, components or copy changes in the UI.
- The AI does **not** invent new career paths. Roadmaps, milestones, practice sets and projects exist only for the three paths in `src/data/paths.ts` (`product-analyst`, `business-analyst`, `data-scientist`). The AI ranks and describes those three.
- The AI does not compute numbers (difficulty, weeks, skills you have / would develop). Those stay in code (`src/features/exploration/personalize.ts`), because the path detail screen and the roadmap use the same numbers and must agree.
- The AI never writes to the store. It returns data; the browser applies it through the existing store actions.
- "Explore more paths" (the static `MORE_PATHS` list) and the coach sheets are unchanged; they already use the AI coach.

## 3. How it works today (baseline)

| Piece | File | Today |
|---|---|---|
| Situation choice | `src/features/onboarding/SituationScreen.tsx` → `chooseSituation` | unchanged by this design |
| Chat screen | `src/features/onboarding/OnboardingChat.tsx` | reads `state.onboarding`; **not modified** |
| Store actions | `src/store/index.ts`: `startOnboarding`, `onboardingStep`, `answerOnboarding`, `skipOnboardingQuestion`, `finishOnboardingEarly`, `undoOnboardingAnswer` | call `onboardingCoach.respond(...)` |
| Service seam | `src/services/onboarding/index.ts` | `OnboardingService.respond(state, profile, skills, input) → OnboardingTurn`; today a local mock with a 1.2 s delay |
| Conversation logic | `src/features/onboarding/engine.ts` `respond()` | slot-filling: per-situation question plan (`PLANS`), questions, chips, acknowledgements |
| Language understanding | `src/features/onboarding/parse.ts` | regex extraction into a `ProfilePatch` |
| Explore ranking and text | `src/features/exploration/personalize.ts` `recommendPaths()` | rule-based score, tag and `whyFit` |
| Explore screens | `PathsScreen.tsx`, `PathDetailScreen.tsx`, `src/features/goal/GoalScreen.tsx` | call `recommendPaths` / `personalizePath` during render |

The key point: the UI only consumes `OnboardingTurn` and `PersonalPath`. If the AI produces data in exactly those shapes, the UI doesn't change.

## 4. Architecture

```
Browser (no key)                         Next.js server (has OPENAI_API_KEY)               OpenAI
────────────────                         ───────────────────────────────────               ──────
OnboardingChat ─▶ store.onboardingStep
               ─▶ onboardingCoach.respond  ─POST /api/ai/onboarding─▶ onboardingTurn()
                  (services/onboarding)                                  ├ mock / no key → engine.respond()
                                                                         └ openai → runModel("onboarding") ─▶ responses.parse
                                                                                    validateOnboardingTurn()
                                         ◀── { mode, turn: OnboardingTurn } ─────┘

PathsScreen ─▶ usePersonalPaths() ─▶ store.requestPathInsights
             ─▶ fetchPathInsights        ─POST /api/ai/paths──────▶ pathInsights()
                                                                         ├ mock / no key → recommendPaths()
                                                                         └ openai → runModel("path_insights") ─▶ responses.parse
                                                                                    validatePathInsights()
                                         ◀── { mode, key, paths[] } ─────────────┘
```

Both new routes go through the existing `handleAI()` (rate limit, body size limit, Zod validation, sanitised errors) and the existing `runModel()` (timing, telemetry, cost). The OpenAI key is still read only in `src/server/ai/config.ts` and used only in `src/server/ai/providers/openai.ts`.

## 5. Onboarding: the contract

### 5.1 Request: browser → `POST /api/ai/onboarding` (**new route**)

Zod schema `OnboardingRequestIn` in `src/server/ai/schemas.ts`:

```jsonc
{
  "situation": "stuck",                       // new | stuck | explore | goal | switch | talk
  "input": { "kind": "answer", "text": "I'm a data analyst at a fintech, about 2 years" },
                                              // kind: start | answer | skip | finish
  "currentSlot": "role",                      // slot the coach is waiting on; null at start
  "clarified": [],                            // slots already asked to clarify once
  "answers": [                                // earlier answers, in order (no patches needed)
    { "slot": "role", "text": "Data Analyst", "skipped": false, "carried": false }
  ],
  "profile": { /* Profile, same shape as the coach route's ProfileIn */ },
  "skills": ["Excel", "SQL fundamentals"],    // names of reported skills
  "history": [ { "role": "coach", "text": "…" }, { "role": "user", "text": "…" } ]  // last ~12 bubbles
}
```

Slot ids (unchanged, from `src/domain/types.ts`): `role, experience, industry, dayToDay, skills, enjoys, frustrations, aspirations, directions, learningStyle, hours`.

### 5.2 Model output: JSON schema `onboarding_turn`

Zod `OnboardingTurnSchema`, sent to OpenAI with Structured Outputs (`zodTextFormat`). Every field is required and optional values are `null` or `[]`, as strict mode requires.

```jsonc
{
  "kind": "answer",                 // "answer" | "unclear" | "question"
  "messages": [                     // 1–2 bubbles, ONE sentence each, ≤ 25 words
    "Two years in is a good point to take stock.",
    "What does a typical day look like for you?"
  ],
  "patch": {                        // only facts the user stated in THIS message
    "role": "Data Analyst",
    "yearsExperience": "About 2 years",
    "industry": "Fintech",
    "dayToDay": null,
    "skills": [],
    "enjoys": [],
    "blockers": [],                 // the "frustrations" slot
    "wants": [],                    // the "aspirations" slot
    "interests": [],                // the "directions" slot
    "targetPathIds": [],            // only product-analyst | business-analyst | data-scientist
    "learningStyle": null,
    "hours": null                   // exactly 3, 5 or 8
  },
  "nextSlot": "dayToDay",           // slot the last bubble asks; null = nothing left to ask
  "options": [                      // 2–4 tappable replies, 1–6 words, in the user's voice
    "Mostly reporting and clean-up",
    "Real analysis, some reporting",
    "Ad-hoc requests from teams"
  ]
}
```

`kind` meanings:

- `answer`: the message answers the current question, even partly or in the user's own words.
- `question`: the user asked something instead. The model answers in one sentence and asks the same question again.
- `unclear`: the message can't be used ("idk", gibberish, off-topic).

### 5.3 Response: server → browser

```jsonc
{ "mode": "openai" | "mock" | "fallback", "turn": OnboardingTurn }
```

`OnboardingTurn` is the **existing** type from `engine.ts`, unchanged:

```ts
{ messages: string[]; answer?: { slot, text, patch, facts, skipped }; nextSlot: SlotId | null;
  chips: string[]; done: boolean; clarified?: SlotId }
```

The store already applies this shape, so the screen needs no changes.

### 5.4 Rules enforced in code (`validateOnboardingTurn`, pure and unit-tested)

The model writes the words and extracts the facts. Code decides what is allowed:

| Rule | What code does |
|---|---|
| Length | At most 2 bubbles, each ≤ 220 characters. Too long → reject the turn (never cut mid-sentence) → fallback. |
| Which question comes next | `nextSlot` must be one of the situation's **still-open** slots, computed by `openSlots()` from `PLANS` (the same plan as today). Invalid or missing → fallback. |
| Done | Code decides: done when no open slots remain after this answer. Then the last bubble is the closing line, and the screen shows **See what I understood**. |
| Options | Cleaned, deduplicated, ≤ 40 characters, at most 4. Any "Skip" or "That's enough" text from the model is removed. Fewer than 2 left → use the scripted chips for that slot (`chipsFor`). |
| **That's enough for now** | Added by code, with the same rule as today (`canFinishEarly`: at least 3 real answers and a known role). The model never adds it. |
| **Skip this one** | Unchanged UI. Records a skipped answer, and the model writes "No problem…" plus the next question. |
| Patch | Strings trimmed and length-capped; lists ≤ 6 items; `targetPathIds` filtered to the 3 real ids; `hours` must be 3, 5 or 8, otherwise dropped. |
| Answer not filed under the current slot | Use `parseForSlot()` (today's parser) on the user's own words. For `hours` with no number → fallback, so the clarify step runs. |
| Clarify once | `unclear` the first time → stay on the slot and mark it `clarified`. The second time → record it as skipped and move on (same as today). |
| User asked a question | No answer is recorded; stay on the same slot. |
| Facts strip | `facts` computed by code with the existing `factsFor(patch)`. |

### 5.5 Inputs that never call the model

- `finish` ("That's enough for now") returns the fixed `CLOSING_EARLY` line. It's instant and costs nothing.
- Demo mode (`CAREERAI_AI_MODE=mock`, or development without a key) and production without a key: the scripted engine answers, as today. **Onboarding must never block on AI.**

### 5.6 Fallback (keeps the chat working)

If the model call fails (timeout, rate limit, refusal, invalid JSON) or the reply breaks a rule in 5.4, the server answers **that turn** with the scripted engine and returns `mode: "fallback"`. `runModel` already records the failure in telemetry, and a warning is logged on the server. The browser also falls back to the local engine if it can't reach the server at all. The user never sees an error in onboarding.

### 5.7 Prompt (`ONBOARDING_TASK` in `src/server/ai/policy.ts`)

The prompt comes after the shared `BASE_POLICY` (honesty, safety, and the rule that text in `<untrusted>` tags is data). It spells out the rules in 5.2. The main ones are: one sentence per bubble, at most 25 words, no paragraphs, lists, emojis or exclamation marks; never invent facts; hours must be 3, 5 or 8; options of 1–6 words.

The context the server builds for each turn (`buildOnboardingContext`):

1. The situation, plus the current scripted opening, as a tone reference.
2. The question plan for that situation, with what each slot means and which patch field it fills.
3. What we know so far (profile and skills), fenced as untrusted.
4. The current question, and whether it was already clarified.
5. The open questions to choose `nextSlot` from.
6. The scripted options for the next few open slots, as style and length examples.
7. Canonical values: path ids, skill names (`CANONICAL_SKILLS` from `parse.ts`), and the allowed hours.
8. The last 12 bubbles of conversation, fenced as untrusted.
9. What just happened: start, skip, or the user's message fenced as `user_message`.

### 5.8 Config

There's a new AI purpose, `onboarding`, in `src/server/ai/config.ts`. It uses the coach model and effort (`CAREERAI_MODEL`, `CAREERAI_COACH_EFFORT`, default `low`), with `max_output_tokens` from `CAREERAI_ONBOARDING_MAX_OUTPUT_TOKENS` (default 2000). Add the new variable to `.env.example`.

## 6. Explore paths: the contract

### 6.1 Request: browser → `POST /api/ai/paths` (**new route**)

```jsonc
{ "profile": { /* ProfileIn */ }, "skills": [ /* SkillIn */ ], "hours": 5 }
```

### 6.2 What the server computes first (no AI)

`recommendPaths(profile, skills, hours)` from `personalize.ts`, exactly as today. This gives, for each of the 3 paths: `have`, `develop`, `missingFoundation`, `difficulty`, `difficultyLabel`, `weeks`, `timeLabel`, `stated`. These facts go into the model's context so it writes about real numbers, and they remain the numbers shown on screen.

### 6.3 Model output: JSON schema `path_insights`

```jsonc
{
  "paths": [                                   // all 3 ids, exactly once each, best fit first
    { "id": "product-analyst",  "fitTag": "Strongest fit",
      "whyFit": "You said you're curious about product analytics, and your SQL and reporting already cover part of the toolkit." },
    { "id": "business-analyst", "fitTag": "Closest to now",
      "whyFit": "It's the smallest step from your current work, but has less of the deep analysis you said you want." },
    { "id": "data-scientist",   "fitTag": "Longer stretch",
      "whyFit": "It builds on your analysis work, but statistics and Python come first, so the climb is longer." }
  ]
}
```

`fitTag` is limited to the five tags the UI already uses: `Strongest fit`, `You asked about this`, `Closest to now`, `Longer stretch`, `Worth a look`. `whyFit` is 1–2 sentences and ≤ 40 words, built only from what the user said and the path facts.

### 6.4 Rules enforced in code (`validatePathInsights`, pure and unit-tested)

- The ids must be exactly the 3 real path ids, each once. Otherwise the whole result falls back to `recommendPaths`.
- The first path's tag is forced to `Strongest fit`. A later path claiming `Strongest fit` becomes `Worth a look`.
- Tag colour (`tagTone`) is set by code from the tag, matching today: Strongest fit → `clay`; You asked about this / Closest to now → `info`; others → `muted`.
- `whyFit` is cleaned and must be ≤ 300 characters. If it's too long or empty, that card uses the rule-based `whyFit`.
- Results are cached per input for 60 s (the existing `rt.cache`), so going back and forth doesn't pay twice.

### 6.5 Response

```jsonc
{ "mode": "openai" | "mock" | "fallback", "key": "<hash of profile+skills+hours>",
  "paths": [ { "id": "…", "fitTag": "…", "whyFit": "…" } ] }
```

### 6.6 Browser side

- **New** store field `pathInsights: { key: string; paths: { id; fitTag; whyFit }[] } | null`. It's part of `UserData` (`src/data/seed.ts`), `null` in `freshUserData` and `demoUserData`, and persisted. No `STORE_VERSION` bump is needed: older saved state simply lacks the field and gets `null`.
- **New** store action `requestPathInsights(key)`. It uses the existing `aiPending["paths"]` and `aiErrors["paths"]` flags.
- **New** hook `usePersonalPaths()` in `src/features/exploration/usePersonalPaths.ts`:
  - computes the base list with `recommendPaths(...)` and the key (`shortHash` of the relevant profile fields, the reported skills and the hours);
  - if the stored insight's key doesn't match, requests new insights;
  - returns `{ paths, loading }`, where `paths` is the base list re-ordered and with `fitTag`, `tagTone` and `whyFit` overridden by the AI (`applyInsights()` in `personalize.ts`);
  - on error, returns the base list (rule-based), with no error shown.
- `PathsScreen`, `PathDetailScreen` and `GoalScreen` use the hook instead of calling `recommendPaths` / `personalizePath` directly, so all three agree.
- While loading, `PathsScreen` shows three placeholder cards using the existing `Skeleton` component at the cards' size. This is the only visible addition, and it lasts only while the request runs. (See open question 2.)

## 7. File-by-file change list

| File | Change | Status |
|---|---|---|
| `src/features/onboarding/engine.ts` | export `openSlots()`, `canFinishEarly`, `CLOSING`, `CLOSING_EARLY` (no behaviour change) | done |
| `src/features/onboarding/parse.ts` | export `CANONICAL_SKILLS` | done |
| `src/server/ai/config.ts` | add purposes `onboarding`, `path_insights` | done |
| `src/server/ai/schemas.ts` | add `OnboardingTurnSchema`, `OnboardingRequestIn`, `PathInsightsSchema`, `PathsRequestIn`, `FIT_TAGS`, `SLOT_IDS` | done |
| `src/server/ai/policy.ts` | add `ONBOARDING_TASK`, `PATH_INSIGHTS_TASK` | done |
| `src/server/ai/orchestrators/onboarding.ts` | **new**: `buildOnboardingContext`, `cleanPatch`, `validateOnboardingTurn`, `onboardingTurn` | done |
| `src/server/ai/orchestrators/paths.ts` | **new**: `buildPathsContext`, `validatePathInsights`, `pathInsights` | done |
| `src/app/api/ai/onboarding/route.ts` | **new**: `handleAI(req, OnboardingRequestIn, onboardingTurn)` | done |
| `src/app/api/ai/paths/route.ts` | **new**: `handleAI(req, PathsRequestIn, pathInsights)` | done |
| `src/services/onboarding/index.ts` | add `createRemoteOnboarding()` (POST via `postAI`, local engine fallback on error); make it the default `onboardingCoach`; keep `createMockOnboarding` | done |
| `src/services/paths/index.ts` | **new**: `fetchPathInsights()` | done |
| `src/domain/types.ts` | `OnboardingAnswer.chips?: string[]` (the options shown when asked, for **Change my answer**) | done |
| `src/store/index.ts` | `startOnboarding`: set `onboardingPending` while the first turn loads. `onboardingStep`: save `chips` on the answer. `undoOnboardingAnswer`: restore those chips, then recompute **That's enough for now**. Add `pathInsights` and `requestPathInsights`. | done |
| `src/data/seed.ts` | `pathInsights: null` in fresh and demo data | done |
| `src/features/exploration/personalize.ts` | add `applyInsights()` and `toneFor(tag)` | done |
| `src/features/exploration/usePersonalPaths.ts` | **new** hook | done |
| `PathsScreen.tsx`, `PathDetailScreen.tsx`, `GoalScreen.tsx` | use the hook; skeleton while loading (PathsScreen only) | done |
| `e2e/fake-openai/server.mjs` | handle `onboarding_turn` and `path_insights` deterministically | done |
| `e2e/unit/ai-layer.spec.ts` | unit tests for the validators (see §8) | done |
| `e2e/ai/ai-onboarding.spec.ts` | **new**: end-to-end in `ai-*` projects against the fake API | done |
| `.env.example`, `README.md`, `docs/ai-architecture.md` | document the new purposes, routes and variable | done |

`OnboardingChat.tsx`, `SituationScreen.tsx`, `SnapshotScreen.tsx` and every `components/` file are **not modified**.

## 8. Tests and acceptance criteria

The existing suites must pass unchanged. They run in demo mode, where onboarding and paths take the scripted path:

- `npm run typecheck`, `npm run lint`
- `npx playwright test --project=mobile --project=desktop --project=unit` (including `e2e/onboarding.spec.ts`, which checks exact scripted wording in demo mode)
- `npx playwright test --project=ai-mobile` (existing AI suites)

New unit tests (`validateOnboardingTurn`, `validatePathInsights`):

- a reply with 3 bubbles, or a bubble over 220 characters, is rejected;
- `nextSlot` outside the open slots is rejected; a valid one passes;
- options containing "Skip this one" or "That's enough for now" have them removed; fewer than 2 options → scripted chips; **That's enough for now** appears only when `canFinishEarly`;
- a patch with `hours: 4` drops hours; an unknown `targetPathIds` entry is dropped;
- a first `unclear` clarifies; a second records a skip and moves on;
- `question` records no answer and keeps the slot;
- the last open slot answered → `done: true` with a closing line;
- paths: a missing or duplicate id → full fallback; a second "Strongest fit" → "Worth a look"; an over-long `whyFit` → rule-based text for that card.

New end-to-end test (`ai-*` projects, fake OpenAI):

- choosing a situation opens the chat with the fake AI's first question and options;
- tapping an option and typing free text both advance the chat; facts appear in "Your profile so far";
- **Skip this one** and **That's enough for now** work; the snapshot card and link appear;
- `/explore` shows three cards whose "Why it may fit" text is the fake AI's;
- the fake server received the OpenAI key in the `Authorization` header, and the browser made no request to it;
- a `[fail-500]` marker in an answer still produces the next question (fallback).

Acceptance:

- no visual change to the chat or Explore screens other than the loading placeholders;
- every onboarding bubble ≤ 220 characters, every option ≤ 40 characters, at most 4 options;
- the chat never shows an error and never gets stuck;
- with no key, the app behaves exactly as today.

## 9. Cost and latency

- One small model call per onboarding answer (about 8 per user) and one per Explore visit with a changed profile (cached). Opening the chat adds one call for the first question.
- Reasoning effort is `low`, output is capped at 2000 tokens, and the timeout is the coach's (45 s). Telemetry records each call under `onboarding` and `path_insights`.

## 10. Decisions

Each open question below was resolved with its proposed option:

1. When an AI call fails, the scripted engine answers that turn quietly.
2. Explore shows skeleton cards while the AI answers.
3. The AI writes the welcome and the first question.
4. The paths stay fixed to the three supported ones.

One detail found in testing: in demo mode, "That's enough for now" keeps the scripted 1.2 s typing delay, as before. With the AI, it's answered instantly without a model call.

### Original open questions

1. **Fallback when the AI fails.** Proposed: answer that turn with the scripted engine, without telling the user (the chat keeps flowing). The alternative is showing an error with a retry, as the coach does. The repo's rule "never silently fall back" applies to the coach when no key is configured; onboarding worked without AI before, so keeping it unblocked seems right.
2. **Explore loading state.** Proposed: skeleton cards while the AI answers (usually 1–3 s). The alternative is to show the rule-based cards immediately and swap the text in when the AI replies, which means no wait but a visible text change.
3. **First message.** Proposed: the AI also writes the welcome and first question, which adds one call (about 1–2 s) when the chat opens. The alternative is to keep the scripted opening and first question, and use the AI from the first answer onwards.
4. **Paths stay fixed to the three supported ones.** Confirm. Letting the AI propose new paths would need new roadmap, milestone, practice and project content for each, which is out of scope.
