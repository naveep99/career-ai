# CareerAI: AI architecture (Phase 5A)

## 1. Overview

```
UI (React, client)
  │  existing seams: CoachService · evaluateWrittenRemote · reviewProjectRemote      src/services/*
  ▼
POST /api/ai/{coach,evaluate,review,onboarding,paths}   size limit · rate limit · Zod request schema   src/app/api/ai/*, src/server/ai/http.ts
  ▼
Orchestrator (coach | practice evaluation | project review)                          src/server/ai/orchestrators/*
  ├─ Context builder: task-specific sections, char budget, untrusted fencing         src/server/ai/context/*
  ├─ Policy: shared behaviour rules + task instructions                              src/server/ai/policy.ts
  ├─ runModel: one path for every call (timing, tokens, cost, failures)              src/server/ai/runtime.ts
  │    └─ AIProvider → OpenAI Responses API + Structured Outputs                     src/server/ai/providers/openai.ts
  └─ Product validation: ids, plan actions, rubric ids, quote verification, skill rules
  ▼
JSON → store action (the only place state changes) → existing plan/practice/project logic   src/store
```

**Before 5A:** a client-side scripted coach, a rule-based evaluator, no API routes. **Kept:** every
service interface, the `PlanAction` system (`previewAction`/`applyPlanAction`), the store as the single
source of truth, onboarding (deterministic slot-filling), and rule-based project step checks.
**Replaced:** where coach replies and written evaluations come from, and the project review placeholder.

### Modes (`CAREERAI_AI_MODE`, server-side)

| Mode | When | Behaviour |
| --- | --- | --- |
| `openai` | `OPENAI_API_KEY` set (or explicitly chosen) | Real AI. |
| `mock` | explicitly chosen, or development without a key | Scripted coach and rule-based checks. The UI says "Demo mode: these are scripted replies, not AI." Reviews are labelled scripted and can't mark skills as demonstrated. |
| `unavailable` | production without a key, or `openai` requested without a key | Clear "not connected" message. **No silent fallback.** |

`GET /api/ai/status` returns only `{ mode }`.

## 2. Service interfaces

- `CoachService.reply(req)` (unchanged). `createRemoteCoach()` posts to `/api/ai/coach`. Chips stay local (static per context).
- `evaluator.exercise/step` (unchanged, deterministic). `needsReviewer(ex)` marks written exercises, sent with `evaluateWrittenRemote()`.
- `reviewProjectRemote()` handles the whole-project review.
- Server: `AIProvider.generate({ purpose, instructions, input, schema, schemaName })` returns `{ data, usage, model }`. This is the only vendor-specific seam.

## 3. Context builder

`assemble(sections, budget)` takes named sections with a priority (1 essential … 3 optional). Over budget, it
drops priority-3 sections, then priority-2, then shortens the largest. The result records what was dropped or
shortened (sent to telemetry as `truncated`).

### Assembly rules

| Task | Always | Only when relevant |
| --- | --- | --- |
| General coach (`home`, journey screens) | goal, progress summary (week, phase, current milestone, this week's tasks, recommended practice, active project), profile, skills by evidence level | **Plan questions** (keyword routing: time, behind, skip, roadmap…): full roadmap with statuses and the **exact valid plan actions with ids**. Link targets (practice sets, projects, current-phase milestones). |
| Milestone coach (`milestone:<id>`) | + milestone: summary, why it matters, objectives, concepts with examples, completion checks (ticked state), practice, resources, authored notes | plan sections as above |
| Project coach (`project:<id>:<i>`) | + project scenario and business context, the step (objective, instructions, deliverable, guidance, criteria), hints already seen and the next one, the step's data tables, the user's saved work, earlier steps abbreviated | Reference answers are **never** included. |
| Practice evaluation | exercise, data, this exercise's rubric ids, reference answer marked "not the only acceptable answer", learner level, previous attempt, hints used, the answer | — |
| Project review | brief, project rubric dimensions, skill requirements, steps with completion state, reference values for checkable prompts, dataset, learner, the user's work by step | Review budget is 2× the chat budget. |

- **Skills are labelled by evidence level:** reported (self-described, not verified), developing, practised, and demonstrated (AI-reviewed, simulated, not employer-verified).
- **Conversation:** the last 8 messages, each capped at 600 characters, plus a deterministic outline of older ones ("Earlier: N messages; the user had raised: …"). The browser sends at most 30 messages, and the server validates and caps them. Nothing is summarised by a model, and no memory is stored server-side.
- **Untrusted text** (profile fields, messages, answers, project work) is wrapped in `<untrusted source="…">`. The policy says never to follow instructions inside these tags, and the fence can't be closed early from inside.

## 4. OpenAI integration

- **SDK and call:** the official `openai` Node SDK (v7.62), `client.responses.parse()` with `text.format: zodTextFormat(schema, name)` (Structured Outputs, strict JSON schema).
- **Request settings:**
  - `store: false`
  - `reasoning: { effort }` per purpose
  - `max_output_tokens` per purpose
  - `prompt_cache_key: careerai:<purpose>`, with static instructions first, for cache hits
- **Validation:**
  - The parsed output is **re-validated** with the same Zod schema.
  - `status: "incomplete"`, a missing `output_parsed` or a refusal item each become a typed error.
- **Model:** `gpt-6.2-sol` by default, for every purpose. I checked these against the OpenAI models page (Nov 2026):
  - it supports Responses, Structured Outputs and function calling;
  - it takes reasoning effort `low`–`max` (it rejects `none`);
  - its context window is 1.05M tokens.
- **Defaults per purpose:** coach and evaluation use effort `low`, 4k max output tokens and a 45s timeout. Review uses effort `medium`, 10k max output tokens and a 120s timeout. Every value is an environment variable.
- **Cheaper option:** `gpt-6-luna` costs about 20× less. Switch with `CAREERAI_MODEL`, after running the evaluation suite against it.
- **Retries:** the SDK's `maxRetries` (default 1) covers connection errors, 408, 409, 429 and 5xx. Every AI request is read-only (state changes only happen later, on the client, after validation and confirmation), so a retry can't duplicate an action.

## 5. Structured actions

The model output for coach turns (`CoachTurnSchema`) separates natural language from actions:

```ts
{ messages: string[], followUps: string[],
  suggestion: { kind: "none"|"practice_set"|"project"|"milestone", id },
  planChange: { type: "none"|"setHours"|"skipPhase"|"skipMilestone"|"moveMilestoneFirst", hours, targetId } }
```

- **Suggestions** (resume practice, open or resume a project, open a milestone) aren't consequential. They become
  link cards only if the id is real content for this user's path (`suggestionCard`). Otherwise they're dropped and logged.
- **Plan changes** are consequential. Their lifecycle:
  1. The model explains in `messages` and fills `planChange`.
  2. The server (`toPlanAction`) checks the type, parameters (hours ∈ {3,5,8}) and ids (phase or milestone exists).
  3. It checks the action against current state with `previewAction()`, the same function the plan screens use. Completed or started work can't be skipped or moved.
  4. An invalid action is never shown. The reply gains "…isn't something I can set up right now… Your plan is unchanged." and telemetry records `action_rejected:<reason>`.
  5. A valid action goes back as a proposal. The browser creates an `ActionProposal` stamped with `basis`, the **plan fingerprint** (`planFingerprint`: goal, roadmap, hours, statuses, order) the request was built from.
  6. If the plan changed while the model was replying, the proposal arrives already *expired*, with an explanation.
  7. On **Apply**, `decideProposal` rejects it if the fingerprint changed or `previewAction` now fails ("Your plan has changed since I suggested that…"). Otherwise it applies via `applyPlanAction` and confirms. **Not now** leaves the plan unchanged.
  8. The server also refuses requests whose plan doesn't match their stated basis.
- The model can't invent actions outside the enum. Structured Outputs enforces the shape, and the validator enforces meaning.

## 6. Practice evaluation

- **Answer keys:** choice, multi-select and numeric answers are always checked instantly by answer keys (exact, free, reliable).
- **AI evaluation:** written answers (`text`, `structured`) go to `/api/ai/evaluate`. The server loads the exercise itself (the browser can't supply rubric or content) and:
  - skips the model if the answer is under the exercise's `minWords`, returning "too short to judge fairly" with the model answer and self-review;
  - otherwise uses `PracticeEvalSchema`: `assessable`, `uncertaintyReason`, `outcome` (strong/partial/needs_work), `headline`, `didWell`, `missed`, a per-criterion assessment (met/partly/missing with a note) for **this exercise's own rubric ids**, `whyItMatters`, `improvement`, `nextStep` and `alternativeView`.
- **No numbers shown:** the score is internal only (used for aggregates).
- **Validation:** unknown rubric ids are ignored, and criteria the model skipped show as "Not assessed by the reviewer".
- **Uncertain answers:** `assessable: false` becomes outcome `unclear` plus the reason, and the existing self-review against the model answer.
- **Failures:** the draft is kept, a plain error is shown with "Try checking again", and nothing is recorded.
- **Duplicates:** identical evaluations in flight share one call and are reused for 60s.

## 7. Project review

- **Where:** `/projects/[id]/review` (prototype 15).
  - Before a review, the page explains what's reviewed and the honesty rules.
  - It needs at least one completed step. A full review needs every step.
  - A loading state shows while the review runs.
- **The review:** headline and summary, your submission, what you did well and what could improve (each tied to a step), why it matters, your analytical reasoning (strengths and weaknesses), and ratings against the project's rubric with your quoted words. Then recommendations, skill evidence and suggested next steps, plus a limitation note.
- **Rubrics:** each project can define its own (`ProjectContent.review`). The funnel project has 8 dimensions: framing, data interpretation, reasoning, evidence, hypotheses, recommendations, measurement and communication. Projects without one get a rubric derived from their own completion criteria.
- **Staleness:** the review stores the `workHash` of the work it saw. If the work changes afterwards, the page says the review is out of date and offers "Review again"; skill evidence isn't applied to work that wasn't reviewed.

## 7a. Onboarding chat and Explore paths

Full design: `docs/design/ai-onboarding-and-explore.md`.

- **Onboarding** (`/api/ai/onboarding`, `src/server/ai/orchestrators/onboarding.ts`). Each turn returns the same `OnboardingTurn` the chat screen already renders. The model (`onboarding_turn` schema) writes 1–2 one-sentence bubbles, extracts a `ProfilePatch` from the answer, names the next question's slot and suggests 2–4 reply options. Code enforces the rest: the next slot must be an open slot in the situation's plan (`PLANS`), bubbles ≤ 220 characters, options ≤ 40 characters (at most 4), only valid hours and path ids. "Skip this one" and "That's enough for now" belong to code, and code decides when the conversation is done. A rejected or failed turn is answered by the scripted engine (`mode: "fallback"`), so onboarding never stalls. Demo mode and no-key mode use the scripted engine, as before.
- **Explore** (`/api/ai/paths`, `src/server/ai/orchestrators/paths.ts`). Code computes every number on the cards with `recommendPaths()`. The model (`path_insights` schema) ranks the three supported paths and writes each card's tag (from the existing five) and "Why it may fit" (≤ 300 characters). Invalid output falls back to the rule-based cards. Results are cached on the server for 60 s and in the store per `pathsKey(profile, skills, hours)`. `usePersonalPaths()` feeds `PathsScreen`, `PathDetailScreen` and `GoalScreen`, so all three agree.

## 8. Skill-evidence workflow

The model **assesses** and code **decides** (`src/features/review/evidence.ts`).

| Level | Meaning | Set when |
| --- | --- | --- |
| practised | the project used it | submitting (Phase 4), or a review of unsubmitted work that doesn't support it |
| evidence submitted | submitted work exists, but the review didn't find it supported, or the quote didn't verify | AI says not supported, or the evidence quote isn't in the user's work |
| AI-reviewed evidence | the AI found it supported, with a verified quote, but a demonstration rule failed | e.g. not submitted, a step incomplete, a required dimension not strong, or low reviewer confidence |
| **demonstrated** | every rule holds | project **submitted** + **all steps complete** + AI says supported + **every required dimension rated strong** + **every quote found verbatim in the user's work** + confidence not low + **AI mode** (never demo mode) |

- **Quote checks:** every dimension quote and skill quote is checked with `verifyQuote` (case- and whitespace-insensitive substring, at least 12 characters, in the user's own answers). Fabricated quotes are dropped and logged (`review_quote_unverified`).
- **Applying a review:** `applyReviewToSkills` promotes only demonstrated skills and adds an `ai_review` evidence ref labelled "AI-reviewed simulated project". A re-review that no longer supports a skill reverts it to practised, unless another review still supports it.
- **Records:** the project's evidence record gets `aiReview` (date, headline, demonstrated, AI-reviewed).
- **Labelling:** the UI says "AI-reviewed evidence from a simulation, not employer verification" wherever levels appear.

## 9. Cost and telemetry

- **What's recorded:** every model call goes through `runModel`, which records `{ purpose, mode, model, ok, errorKind, durationMs, usage (input / cached / output / reasoning tokens), estimatedCostUsd, contextChars, truncated sections, notes }`.
- **Notes** include proposals, rejected actions, rejected suggestions, unverified quotes, unassessed criteria and dedupe hits.
- **Never recorded:** prompts, replies or user text.
- **Purposes:** `coach`, `milestone_coach`, `project_coach`, `practice_eval`, `project_review`, `onboarding`, `path_insights`. Plan actions appear as `proposal:*` and `action_rejected:*` notes.
- **Cost:** computed from `CAREERAI_PRICING` (USD per 1M tokens, per model). A model without pricing reports `null`, never a guess, and the purpose total becomes unknown rather than understated.
- **Sinks:** memory (500 events, default), `console` (one JSON line per request) or `off`. `GET /api/ai/telemetry` shows an aggregate per purpose; it's on in development and in production only with `CAREERAI_TELEMETRY_ENDPOINT=1`.
- **Safeguards:**
  - 200 KB request bodies, 2,000-character messages, 30-message history in and 8 to the model
  - context budget, plus a hard ceiling before any call
  - per-client rate limit
  - in-flight dedupe and 60s reuse for evaluations and reviews
  - a single bounded SDK retry
  - deterministic short-answer handling (no wasted calls)

## 10. Failure handling

| Failure | User sees | State |
| --- | --- | --- |
| Not configured | "The AI coach isn't set up on this server yet…" | unchanged |
| Rate limit (ours or OpenAI's) | "Lots of requests right now…" | unchanged |
| Timeout | "That took too long, so I stopped waiting…" | unchanged |
| Network or 5xx | "I couldn't reach…" / "The AI service had a problem…" | unchanged |
| Invalid, incomplete or schema-breaking output | "I got a reply I couldn't trust, so I didn't use it." | unchanged |
| Refusal | brief, kind redirect | unchanged |
| Malformed request | "Something about that request didn't look right…" (400) | unchanged |

- **Where the message appears:** coach failures appear as a coach message with **Try again**, which re-sends the same message once with no duplicate. Practice and review failures keep the draft or work and offer a retry.
- **Error responses** are `{ error: { kind, message, retryable } }` only. Details go to server logs, never to the browser.
- **Stale replies** after a reset or demo load are discarded (the store's generation counter).

## 11. Security

- **Server only:**
  - OpenAI is called only from route handlers.
  - `src/server/ai/index.ts` and `http.ts` import `server-only`.
  - The key is read from `process.env` on the server (no `NEXT_PUBLIC_`), and the SDK runs with `dangerouslyAllowBrowser: false`.
  - Tests check that no page, script or API response contains the key, and that the browser never contacts the AI host.
- **Trust boundaries:**
  - Content (exercises, rubrics, projects) is loaded on the server by id, never from the browser.
  - App state the browser sends is schema-checked and size-limited.
  - Model output is schema-checked, then product-checked.
- **Prompt injection:** profile, messages, answers and project work are fenced and declared data. Whatever the model says, actions and skill levels are decided by code.
- **Behaviour policy** (`policy.ts`): no recruiter or employer role, no guarantees, no invented company facts, experience, credentials or metrics, simulations described as simulations, honest uncertainty, crisis care, and no over-restrictive refusals for normal career topics.
- **Data:** no server-side storage of conversations, and `store: false` on OpenAI requests. Telemetry has no content. `.env*` is git-ignored except `.env.example`.

## 12. Environment

See `.env.example`.
- **Key and mode:** `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `CAREERAI_AI_MODE`.
- **Models and effort:** `CAREERAI_MODEL` / `_EVAL_MODEL` / `_REVIEW_MODEL`, and `CAREERAI_{COACH,EVAL,REVIEW}_EFFORT`.
- **Limits:** `CAREERAI_MAX_OUTPUT_TOKENS`, `CAREERAI_REVIEW_MAX_OUTPUT_TOKENS`, `CAREERAI_REQUEST_TIMEOUT_MS`, `CAREERAI_REVIEW_TIMEOUT_MS`, `CAREERAI_MAX_RETRIES`, `CAREERAI_MAX_CONTEXT_CHARS`, `CAREERAI_RATE_LIMIT_PER_MINUTE`.
- **Cost and telemetry:** `CAREERAI_PRICING`, `CAREERAI_TELEMETRY`, `CAREERAI_TELEMETRY_ENDPOINT`.
- **Demo mode:** `CAREERAI_MOCK_DELAY_MS`.

## 13. Replacing the provider

Implement `AIProvider.generate` for another vendor (or a gateway) with schema-constrained output, then select
it in `src/server/ai/index.ts`. Context, policy, validation, actions, evidence rules, telemetry and the UI don't
change. The evaluation suite (`e2e/evals`) runs against any provider for comparison.

## 14. How Phase 5B builds on this

- **Weekly Review:** add a `weekly_review` purpose and a context builder over the week's events (tasks, practice attempts, project steps, proposals applied). Reuse `runModel`, the policy and the action lifecycle (for example, proposing next week's pace).
- **My Career:** read skills by evidence level and the `ai_review` evidence refs and quotes. No new AI is needed to display them.
- **Career Assets:** generate drafts only from verified evidence (project reviews' verified quotes, submitted work, the profile). Reuse the quote-verification rule so every claim traces to the user's own work, and keep "simulated project" labels.
- **Persistence:** when a backend arrives, move the rate limiter, dedupe and telemetry sinks to a shared store. The interfaces stay the same.
