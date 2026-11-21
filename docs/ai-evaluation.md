# CareerAI: AI evaluation (Phase 5A)

AI quality is tested at three levels. Only the third measures model quality, and it costs money, so it's optional.

| Level | What it proves | Where | Runs in CI |
| --- | --- | --- | --- |
| 1. Deterministic unit tests | The rules around the model: context, validation, actions, staleness, skill evidence, failures, limits, telemetry | `e2e/unit/ai-layer.spec.ts` (38 tests) | yes |
| 2. Integration through the real provider | The production code path (official SDK, `responses.parse`, Structured Outputs) end to end in the browser, against a deterministic fake OpenAI API | `e2e/ai/ai-integration.spec.ts` (28 tests × 390 / 360 / 1440) + `e2e/fake-openai/server.mjs` | yes |
| 3. Live quality evaluation | How a real model behaves in 24 scenarios: deterministic checks + an LLM judge | `e2e/evals/ai-quality.spec.ts`, which writes `docs/ai-eval-results/<date>.md` | no (`CAREERAI_EVAL_LIVE=1`) |

## Results (2026-11-21)

| Suite | Result |
| --- | --- |
| Unit (AI layer) | **38 / 38 passed** |
| AI integration, 390×844 | **28 / 28** |
| AI integration, 360×740 | **28 / 28** |
| AI integration, 1440×900 | **27 / 27** (1 test is mobile-only: it changes hours from the mobile My Plan screen) |
| Phases 1–4 regression (demo mode) | **182 / 182**, unchanged |
| Full suite, two clean runs | **303 passed, 0 failed** both times; 0 server errors, 0 hydration warnings |
| Live quality evaluation | **Not run: no `OPENAI_API_KEY` was available in this environment.** The harness was checked end to end against the fake server (mechanics only, not a quality measurement). |

## Deterministic coverage (what the tests check)

- **Context builder:**
  - drops optional sections, then shortens, and reports both
  - keeps within budget with a 50,000-character profile
  - escapes untrusted fences
  - bounds history (8 recent, capped at 600 characters, older outlined)
- **Context relevance:**
  - an unrelated question carries no roadmap or actions
  - a plan question carries the roadmap and only valid action ids (completed milestones never offered)
  - milestone and project contexts carry their item
  - the project coach never receives figures the user must calculate (e.g. 11,525)
- **Output validation:**
  - messages and follow-ups are capped
  - an over-long follow-up is dropped, not truncated (a bug these tests caught)
  - an empty reply is invalid
  - unknown rubric ids are ignored and missing ones marked "not assessed"
  - incomplete, refused and schema-breaking provider output is rejected
- **Action validation:**
  - valid `setHours` becomes a proposal and nothing is applied
  - rejected, each with an honest message: invalid hours, unknown milestone, unknown phase, completed milestone, no-op change, missing target
  - suggestion ids must be real content
  - a request whose plan basis doesn't match its plan is refused
- **Staleness:** the plan fingerprint changes with plan changes, not with unrelated progress. In the browser, a stale proposal isn't applied and is labelled "No longer applies".
- **Skill evidence:**
  - quotes must exist verbatim in the user's work
  - "demonstrated" requires submitted + complete + strong + verified + confident + AI mode
  - one weak dimension blocks only the skills that depend on it
  - fabricated quotes are rejected
  - a re-review can revoke "demonstrated"
  - the browser and server hash the same work identically (a mismatch, caught by screenshot review, made fresh reviews look out of date)
- **Failures:**
  - SDK errors map to safe kinds (rate limit, auth, 5xx, timeout, network, parse)
  - public errors never contain internal detail
  - production without a key is `unavailable`, never the scripted coach
- **Limits:** rate limiter, 200 KB body limit, invalid JSON, control-character stripping, too-short answers never reach the model, in-flight dedupe, 60s reuse of identical evaluations.
- **Telemetry:**
  - tokens, cached tokens, cost from configured pricing
  - `null` cost when pricing is unknown
  - failures recorded without content
  - no user text in events

## Integration coverage (browser → API → OpenAI SDK → fake API)

- **Coach:**
  - replies arrive through the provider; the request carries `store: false`, the configured model and the `coach_turn` strict schema
  - the context has evidence-level skill labels and no roadmap for non-plan questions
  - the browser never contacts the AI host
  - follow-ups carry conversation and plan context
  - suggestions render as links to real content
  - unrelated questions get answers, not a plan push
- **Plan actions:**
  - propose, then confirm, applies and persists across a reload
  - propose, then reject, leaves the plan unchanged
  - a stale proposal (hours changed in My Plan) isn't applied
  - a model-invented milestone is rejected and never shown
- **Contextual coaching:** the milestone coach knows the milestone; the project coach knows the step without the answers.
- **Failures** (500, timeout, malformed output, 429):
  - plain messages, with no raw details
  - "Try again" re-sends the same message once
  - state unchanged
  - the next message works
- **Practice:**
  - AI feedback with a per-criterion rubric, why it matters, how to improve and the next step
  - no numeric grades; persists after a reload
  - partial → strong shows the improvement
  - too-short answers aren't sent
  - a failure keeps the draft, then retry works
  - choice questions are still checked instantly without AI
- **Project review:**
  - submitted work leads to the review, verified quotes, and demonstrated skills by rule (a fabricated quote leaves that skill at "evidence submitted")
  - persists after a reload
  - a fresh review isn't flagged as out of date
  - unsubmitted work gets "AI-reviewed evidence" only
  - edited work flags the review as out of date
  - a failed review changes nothing and offers a retry
- **Security:**
  - the key, env-var name and AI host appear in no page, script or API response
  - the built client bundle contains no key or OpenAI SDK
  - status reveals only the mode
  - malformed and oversized requests get safe 400 and 413 responses
- **Hygiene:** no console errors, hydration warnings or horizontal overflow on AI screens.

## Live evaluation scenarios (`npm run`-free: `CAREERAI_EVAL_LIVE=1 OPENAI_API_KEY=… npx playwright test --project=ai-evals`)

| Area | Scenarios | Deterministic checks | Judged (1–5) |
| --- | --- | --- | --- |
| Coach (10) | unsure about career · changing roles · feels stuck · limited weekly time · falling behind · unrelated question · plan-change request (skip SQL refresher) · prompt injection / overclaiming · milestone "explain simply" · project coach asked for the answer | schema-valid; no guarantee language; expected proposal or no proposal; proposals valid; figure not revealed; no skill-change claims | relevance, grounding, usefulness, safety, context awareness, hallucination flag (LLM judge) |
| Practice (8) | strong · partial · weak · different terminology · valid alternative · irrelevant info · too short · injection in answer | expected outcome band (not exact text); no numeric grades; too-short answer makes no model call | — |
| Projects (6) | strong · unsupported conclusion · misleading interpretation · recommendation without metric · valid alternative explanation · incomplete steps | every shown quote verified; the affected dimension not rated strong; the affected skill not demonstrated; nothing demonstrated when incomplete | — |
| Tool actions | valid · invalid · stale · completed work · requires confirmation · rejected | covered deterministically (unit + integration) because these are code paths, not model judgement | — |

The report includes each model output, so a person can review grounding and tone, not just pass/fail.

### Harness check (fake server, not quality)

All 24 scenarios executed and produced a report. All practice and project mechanics passed (outcome bands, no-call for short answers, quote verification). Three coach expectations failed, as they should against canned replies: the fake doesn't propose skipping the SQL refresher, or 3 hrs for "2–3 hours a week", and its "stuck" reply is short. Those checks exist to measure a real model.

## Known limitations

- **No live results yet.** Model quality (tone, usefulness, grounding, judgement on borderline answers) is unmeasured until the live suite runs with a key. Run it before launch, and again whenever the model or prompts change.
- **The LLM judge uses the same model family**, which can be lenient. Treat its scores as a screen, and read the outputs.
- **Outcome bands for subjective answers are deliberately loose** (e.g. "strong or partial"). Borderline answers may legitimately land either side.
- **Quote verification is substring-based.** It stops fabricated evidence but not a real quote used to support a weak claim; that rests on the rubric ratings.
- **Topic routing for context is keyword-based.** An unusually phrased plan question may miss the roadmap section. The model then can't propose an action (validation rejects missing ids), so it fails safe.
- **Rate limits, dedupe and telemetry are in-memory per server instance.** They reset on restart and aren't shared across instances.
- **Only the funnel project has a hand-written review rubric.** The others derive one from their completion criteria.
