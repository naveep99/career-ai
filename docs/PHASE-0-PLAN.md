# CareerAI — Phase 0: Audit & Implementation Plan

Status: **for review**. No application code has been written yet.

---

## 1. Existing project audit

| Item | Finding |
|---|---|
| Repository | `/career_assistant_any_new` is **empty**: no files, no `package.json`, not a git repo |
| Framework / deps / routing / components | None. Nothing to reuse and nothing to break |
| Toolchain | Node 24.20, npm 11.19, git 2.50. No pnpm, no Vercel CLI |

**Conclusion:** This is a greenfield build. The only source of truth is the prototype.

## 2. Prototype access & what was inspected

I had full access to the prototype canvas, so I didn't need screenshots. I read the **source of all 19 artboards** (`project/*.dc.html`) and the canvas index. That covers markup, inline styles, copy and the interaction logic in each screen's script. I did not render screenshots, so pixel-level checks happen during build in each phase.

Each artboard is a self-contained 390×844 component (Desktop is fluid at 1440). The artboards link to each other with `<a href>` and keep local state in a small class. State does **not** carry across screens in the prototype. That's the main architectural gap the real app must close (see §9).

### Design tokens extracted (by frequency of use)

| Role | Value | Notes |
|---|---|---|
| Background (canvas) | `#F7F5F0` | warm off-white |
| Surface | `#FFFFFF` | cards, bubbles, tab bar |
| Surface muted | `#EFECE5`, `#F0EDE6` | profile strip, segmented controls, close buttons |
| Primary (ink navy) | `#263C50` | primary buttons, user bubbles, dark cards, selected states |
| Text | `#202B36` / secondary `#5F6670` / tertiary `#7A808A` / `#3B4652` | |
| Accent (clay) | `#D97757` | coach mark dot, "now" states, progress |
| Accent text / link | `#B5532F` (hover `#8F3F22`) | links, emphasis, focus ring |
| Border | `#E9E6DF`, `#E2DDD3`, `#CFC8BB` (stronger) | |
| Success | bg `#E7F0E9`, fg `#2F6B47` / `#234F35` | done, "Strong understanding" |
| Warning | bg `#FBEFD9`, fg `#7A4B0C` | "Close", "Developing" |
| Attention | bg `#F6E3D9`, fg `#8F3F22` | tags, "Needs practice" |
| Info chip | bg `#E8EDF4`, fg `#263C50` | skill chips |
| On-dark | `#C9D3DD`, `#DCE3EA`, `#E9A487` | text/progress on navy cards |

- **Type:** Manrope 600/700/800 for display and headings, Inter 400/500/600 for body. Scale: 34 (welcome H1), 27–28 (screen H1), 22, 19–20, 17–18, 16, 15 (body/chat), 14, 13, 12 (overline caps, `letter-spacing .06–.08em`), 11.5.
- **Radii:** 999 (chips/pills), 24 (sheets), 20 (feature cards), 18 (chat bubbles, with one 4px "tail" corner), 16 (primary buttons, cards), 14, 12 (icon buttons, inputs), 3–4 (progress segments).
- **Sizing:** primary CTA 56px tall, secondary 48px, icon buttons 44×44, chips ≥44px min-height. Screen side padding is 24px (content) or 16px (chat).
- **Motion:** `rise` (8px fade-up, .3–.6s), `sheet` (40px slide-up), `blink` (typing dots), `pulse` (welcome). Chat replies use a ~1.1–1.3s simulated typing delay.
- **Iconography:** inline stroke SVGs (2px, round caps), plus a coach mark: a navy circle with a clay "head" and a shoulder arc. No icon library.

## 3. Screen list, routes & connections

| # | Screen | Proposed route | Key interactions in prototype | Exits to |
|---|---|---|---|---|
| 01 | Welcome | `/` | animated journey illustration | 02; "I already have an account" → 09 |
| 02 | Career situation | `/start` | 6 single-select cards, contextual hint, disabled→enabled CTA | 03 (or 09 if "I just want to talk") |
| 03 | Conversational onboarding | `/start/chat` | scripted 5-step chat, suggestion chips, "Skip this one", free text, typing indicator, live "Your profile so far" fact chips, final "snapshot ready" card | 04 |
| 04 | Career snapshot | `/start/snapshot` | Edit mode (role, years, remove blockers/wants/skills, add skill), "Talk about this" coach sheet w/ 3 canned Q&As | 05 |
| 05 | Career paths | `/explore` | 3 expandable path cards (one open at a time), "Explore more paths" reveals 7 more | 06 |
| 06 | Path detail (Product Analyst) | `/explore/[pathId]` | compare-with-BA table toggle, coach sheet, taster exercise link | 07; taster → 12 |
| 07 | Goal confirmation | `/goal` | static summary, journey preview | 08; "still exploring" → 05 |
| 08 | Roadmap generation | `/roadmap/new` | 4-step "building" loader → roadmap; hours (3/5/8) recalculates weeks; expandable phases with why/objective/resources/practice/project/done-when | 09 |
| 09 | Coach home | `/coach` | goal card + 8-segment progress; expandable "this week" checklist; persistent chat with chips, branching replies, **action cards** (link into Practice/Plan); composer | 10, 12, 16, 17 |
| 10 | My Plan | `/plan` | Adjust hours (toast), dark "this week" card w/ checkable tasks + progress bar, timeline of 4 phases → milestones, "I already know SQL basics" skip/undo | 11, 14, 18, 07, 09 |
| 11 | Milestone detail | `/plan/milestones/[id]` | concept chips w/ definitions, resource "Mark as read", alternatives toggle, done-when self-check, contextual coach sheet w/ composer | 12 |
| 12 | Practice | `/practice/[setId]` | 2 exercises: pick option, optional reasoning, up to 2 hints, "checking" state, graded feedback (best/close/other), retry, next, finish summary | 14, 09 |
| 13 | Projects | `/projects` | active project card, 2 recommended (queue/undo), completed | 14 |
| 14 | Project workspace | `/projects/[id]` | 8 steps (done/current/locked) expandable, inline step coach, submission sheet (pre-filled) | 15 |
| 15 | AI review | `/projects/[id]/review` | "reading" loader, strengths/improvements, skill levels, submission toggle, "Improve my work" checklist, "Continue" → step complete | 14, 16 |
| 16 | Weekly review | `/review/weekly` | challenge chips → coach reply that **changes next week**, reflection note, hours for next week | 10, 07 |
| 17 | My Career | `/career` | goal card, profile (inline-edit industry), skills tabs **You have / Developing / Shown**, interests, assets list, journey timeline | 18, 07 |
| 18 | Career assets | `/career/assets/[projectId]` | 4 tabs (resume bullet variants + add, case study outline, STAR story, skill evidence) with first-view "drafting" state | 09 |
| 19 | Desktop workspace | ≥1024px layout of the workspace routes | sidebar nav + recent conversations, central coach chat, switchable right context panel (week / plan / projects / career), action that applies a plan change | — |

The bottom tab bar (Coach · My Plan · Projects · My Career) appears on 09, 10, 13 and 17. Every other workspace screen is a pushed detail screen with a back button and no tab bar. The real app will keep exactly that split.

## 4. Recommended architecture

### Stack

| Choice | Recommendation | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Nothing to preserve. The AI coach will eventually need a server boundary so model keys never ship to the browser, and Next route handlers give that without a separate backend. File-based routing also maps 1:1 onto the route table above. |
| Styling | **Tailwind CSS v4**, tokens in `@theme` | The prototype is already token-driven inline styles. These map directly to utilities, so we get no bespoke CSS sprawl. |
| Client state | **Zustand** (+ `persist` → localStorage) | State has to be shared across screens: ticking a task on Coach must show on Plan, finishing Practice ticks the weekly task, and changing hours affects Roadmap, Plan and Weekly. React Context would re-render everything. Zustand is ~1 KB with no boilerplate. |
| Fonts | `next/font/google` (Inter, Manrope) | self-hosted, no layout shift |
| Icons | Local SVG components, copied from the prototype | fidelity; no icon library needed |
| Animation | CSS keyframes from the prototype | no motion library needed |
| Testing | **Playwright** (dev only) + `tsc` + ESLint | needed to validate routes, transitions and the 390px/1440px layouts in each phase. Unit tests for pure selectors are added only if logic warrants it. |

No other runtime dependencies are planned. No auth, database or AI provider in Phases 1–6 (see §10).

### Layering

```
UI (app/ routes + features/*/components)
   │  reads via hooks/selectors, dispatches actions
State (store/ — Zustand slices, persisted)
   │  seeded from
Data (data/ — typed mock content: paths, roadmap, milestones, exercises, projects…)
   │
AI service (services/coach/ — CoachService interface)
   ├─ MockCoachService: prototype's scripted replies, chips, action cards, typing delay
   └─ (later) LiveCoachService → /api/coach route handler → LLM, same interface
```

UI components never import mock data directly. They go through the store and `services/`. Swapping in a backend then means re-implementing `data/` loaders and `CoachService`, not the screens.

### Folder structure

```
src/
  app/
    layout.tsx                    fonts, tokens, <StoreHydrationGate>
    page.tsx                      01 Welcome
    start/page.tsx                02   start/chat/page.tsx 03   start/snapshot/page.tsx 04
    explore/page.tsx              05   explore/[pathId]/page.tsx 06
    goal/page.tsx                 07   roadmap/new/page.tsx 08
    (workspace)/layout.tsx        AppShell: mobile tab bar | desktop sidebar + context panel
      coach/page.tsx              09
      plan/page.tsx               10   plan/milestones/[id]/page.tsx 11
      practice/[setId]/page.tsx   12
      projects/page.tsx           13   projects/[id]/page.tsx 14   projects/[id]/review/page.tsx 15
      review/weekly/page.tsx      16
      career/page.tsx             17   career/assets/[projectId]/page.tsx 18
  components/
    ui/        Button, IconButton, Card, Chip, Tag/LevelBadge, Checkbox, RadioCard,
               SegmentedControl, ProgressSegments, ProgressBar, Disclosure, Sheet, Toast,
               PageHeader, SectionLabel, Timeline, CoachMark, Avatar, Skeleton
    chat/      MessageList, MessageBubble, TypingIndicator, ActionCard, SuggestionChips,
               Composer, CoachSheet (contextual drawer)
    layout/    AppShell, MobileTabBar, DesktopSidebar, ContextPanel, StickyFooter
    icons/
  features/
    onboarding/  exploration/  goal/  roadmap/  coach/  plan/  milestones/
    practice/    projects/     reviews/  career/  assets/
      (each: components/, hooks, pure logic e.g. gradeAnswer(), weeksForHours())
  store/        index.ts + slices: profile, onboarding, goal, roadmap, week, progress,
                practice, projects, reviews, assets, coach (threads)
  data/         seed/*.ts — all prototype content, typed
  services/coach/  types.ts, mockCoach.ts, scripts/*.ts
  domain/       types.ts (data model below), selectors.ts
```

## 5. Component inventory (deduplicated across 19 screens)

| Component | Used on | Notes |
|---|---|---|
| `CoachMark` | all | logo/avatar; sizes 22–32; light/dark variants |
| `PageHeader` | 02–08, 11, 12, 14–16, 18 | back (44px) · centred overline title · optional right action |
| `Button` | all | `primary` (56 navy), `secondary` (48 text / outlined), disabled |
| `StickyFooter` | 02, 04, 06–08, 11, 12, 14–16 | bordered CTA area, safe-area aware |
| `RadioCard` | 02, 12, 18 | title + desc + radio or letter badge; selected = 2px navy |
| `SuggestionChips` | 03, 04, 06, 09, 11, 14, 19 | right-aligned, outlined, wrap |
| `MessageBubble` | 03, 04, 06, 09, 11, 14, 19 | AI (white, tail top-left, avatar only on first of a run) / user (navy, tail bottom-right) |
| `ActionCard` | 03, 09, 19 | kicker · title · meta · CTA, inside an AI bubble |
| `TypingIndicator` | chat screens, 12, 16 | three dots |
| `Composer` | 03, 09, 11, 19 | pill input + round send (enabled state); attach button (disabled) on 09 |
| `CoachSheet` | 04, 06, 11 | bottom-sheet chat bound to a context ("Talking about: …") |
| `Disclosure` | 05, 06, 08, 10, 11, 14, 15 | header button with rotating chevron, `aria-expanded` |
| `Checkbox` row | 09, 10, 11, 15 | 22px rounded box; light and on-dark variants |
| `SegmentedControl` | 08, 10, 16, 17 | hours 3/5/8; skill tabs |
| `ProgressSegments` | 09, 13, 19, 12 | n segments, done/now/upcoming |
| `ProgressBar` | 10, 19 | |
| `Timeline` | 06, 07, 10, 17 | dot + connector, states done/now/upcoming |
| `Chip/Tag/LevelBadge` | many | skill chip, fit tag, Strong/Developing/Needs practice |
| `Card` variants | many | white, dark navy "insight", success, dashed empty-state |
| `Toast` | 10 | `role=status`, auto-dismiss |
| `Skeleton/Loader` | 08, 15, 18 | stepped loader, shimmer blocks |
| `MobileTabBar` | 09, 10, 13, 17 | 4 items, `aria-current` |
| `DesktopSidebar`, `ContextPanel` | 19 | |

## 6. State management plan

A single Zustand store with domain slices, persisted to localStorage (versioned key, with a migration hook). It's seeded from `data/seed` on first run. There are two seeds:
- **fresh**: what onboarding produces (the Welcome → Situation → Chat path fills profile/facts).
- **demo "Aarushi, week 2"**: the mid-journey state the workspace screens depict. "I already have an account" loads this.

Cross-screen rules the store must enforce (all are implied by the prototype's copy):

| Event | Effects |
|---|---|
| Hours changed (Roadmap / Plan / Weekly / coach chat) | total weeks 12 / 8 / 6, phase week labels, finish-date note, Home "Week x of N" |
| Weekly task toggled (Coach or Plan) | same task list on both, `doneCount`, progress bar, "Week 2 done" toast |
| Practice set finished | ticks "Complete one exercise"; adds a journey event; updates skill "Developing" evidence |
| Milestone criteria all ticked | milestone → done; phase status "x of 4 milestones" |
| "I already know SQL basics" | milestone skipped, phase shortened, coach-suggested skip uses the same action |
| Project step submitted → reviewed → Continue | step complete, project "step n of 8" everywhere (Projects, Plan, Weekly, Desktop panel), skill moves to **Shown** with evidence |
| Coach action "Plan updated / Apply" | actually mutates the roadmap (not just text) |
| Snapshot edits | profile role/years/skills used by Career, Paths copy ("…your experience as a {role}") |
| Weekly challenge chosen | next-week items and hours change as in prototype |

Simple local UI state (which disclosure is open, a draft input, sheet open) stays in component `useState`. It doesn't go in the store.

## 7. Data model (TypeScript, abridged)

```ts
type SkillStatus = 'reported' | 'developing' | 'demonstrated';
interface Skill { id; name; status: SkillStatus; source: string; evidence?: EvidenceRef[] }
//  reported = "You told me" (never shown as verified); developing = from roadmap;
//  demonstrated = only set by a reviewed submission or completed exercise.

interface Profile { name; role; yearsExperience; dayToDay; industry?; situation: SituationId;
  blockers: string[]; wants: string[]; interests: string[]; hoursPerWeek: 3|5|8 }
interface OnboardingState { step; facts: string[]; transcript: CoachMessage[]; done }

interface CareerPath { id; name; fitTag; difficulty: 1|2|3; description; whyFit; timeAtHours;
  have: string[]; develop: string[]; exampleWork; responsibilities; transition: Stage[];
  taster?: PracticeSetId; comparison?: Record<string, [string,string]> }
interface Goal { pathId; chosenAt; reasons }

interface Roadmap { goalPathId; hoursPerWeek; currentWeek; phases: Phase[] }
interface Phase { id; title; why; objective; resource; alt; practice; projectUse; doneWhen; effortHrs;
  milestoneIds: string[] }
interface Milestone { id; phaseId; title; summary; durationMin; concepts: {name, def}[];
  resource: Resource; alternatives: Resource[]; practiceSetId?; criteria: {text, done}[];
  status: 'done'|'in_progress'|'up_next'|'skipped'; skippable?: boolean }
interface WeekPlan { week; theme; tasks: { id; text; estimate; done; linksTo? }[] }

interface PracticeSet { id; exercises: Exercise[] }
interface Exercise { id; intro; question; sub; options: string[]; best: number; close?: number;
  hints: string[]; feedback: Record<'best'|'close'|'other', {verdict; good; better}> }
interface Attempt { exerciseId; choice; reasoning; hintsUsed; result; at }

interface Project { id; title; brief; skills; status: 'active'|'queued'|'done'|'recommended';
  steps: ProjectStep[] }
interface ProjectStep { n; title; status: 'done'|'current'|'locked'; summary?; objective?; how?: string[];
  resources?; expectedOutput?; doneWhen?; submission?: Submission; review?: Review }
interface Review { strengths: string[]; improvements: string[]; whyItMatters; skillLevels:
  {skill; level: 'strong'|'developing'|'needs_practice'}[]; nextStep; fixes: {text, done}[] }

interface WeeklyReflection { week; challenge?; note?; nextHours }
interface CareerAsset { projectId; type: 'resume'|'case_study'|'story'|'evidence'; variants; chosen?; addedAt? }
interface JourneyEvent { text; at }

interface CoachThread { contextKey: 'home'|`snapshot`|`path:${id}`|`milestone:${id}`|`project:${id}:${n}`;
  messages: CoachMessage[] }
interface CoachMessage { id; role: 'coach'|'user'; text; action?: ActionCard; chips?: string[] }
interface ActionCard { kicker; title; meta; cta; href?; effect?: CoachEffect }  // effect mutates store
```

`CoachService.reply(thread, userText, context) → Promise<{messages, chips?, effects?}>` is the only seam the UI calls. The mock version reproduces the prototype's response maps per context.

## 8. Responsive & desktop plan

- **Mobile (default, <768px):** exactly the 390px designs. Fluid down to 360px and up to 767px with a centred column max-width of ~480px for content. Use `100dvh` and `env(safe-area-inset-*)` instead of the fixed 844 frame.
- **Tablet (768–1023px):** not designed. Proposal: the mobile layout, centred, max-width 560px, with the tab bar kept.
- **Desktop (≥1024px):** prototype 19. Left sidebar (logo, 4 nav items with hints, recent conversations, user), central main area, and a collapsible right context panel (320px).
- **Onboarding flow (01–08) on desktop:** not designed. Proposal: a centred 480px column on the `#F7F5F0` canvas, no sidebar.

## 9. Gaps, inconsistencies & risks found in the prototype

These are issues I found. I won't silently "fix" them; each needs a decision (see §11) or gets the stated default.

1. **No shared state between screens.** Each artboard resets. *Default:* the store in §6.
2. **Progress numbers disagree across screens**, because each artboard is a snapshot of a different moment:
   - Projects says "Step 4 of 8".
   - Project says "3 of 8 done", with step 4 in progress.
   - Plan says "3 of 8 steps".
   - Weekly says "4 of 8".
   - Desktop says "step 5 of 8".
   - Assets says the project is "completed".

   *Default:* all of these get derived from one project state, so they always agree.
3. **Career assets assumes a finished project**, while the rest of the demo is mid-project. Needs a decision.
4. **Only one item has full content in several areas:**
   - **Paths:** only the Product Analyst detail exists. BA and DS lead to the PA page, and the 7 "also worth a look" paths aren't tappable.
   - **Milestones:** only one milestone exists. Plan lists 11, all linking to the same screen.
   - **Practice:** only one set (2 exercises). The Home chips promise others (window functions, join bug).
   - **Projects:** only one project workspace. Locked steps have only a one-line preview.

   *Default:* reuse the existing templates and write content in the same voice, marked as mock. No new layouts.
5. **Situation selection doesn't change onboarding.** The chat opens with "You said you're feeling stuck" whatever was picked. *Default:* only the opening line varies per situation, using the hint copy from screen 02; the rest of the script is shared.
6. **Free-text answers in onboarding and chats** can't be understood by a scripted mock. *Default:* advance the script / give the prototype's generic fallback reply ("Is this about your current job, your learning, or what comes next?"). Real understanding needs the live AI (out of scope for now).
7. **Disabled "coming soon" controls** (attach file on 09 and 14) conflict with the "no placeholder buttons" rule. Needs a decision.
8. **Coach action cards claim changes** ("Plan updated: 3 hrs a week for 2 weeks") but change nothing. *Default:* wire them to real store effects.
9. **The desktop nav only switches the right-hand panel.** The chat always stays centre, and there's no full Plan/Projects/Career page on desktop. Needs a decision.
10. **Weekly review** is framed as "It's Friday". *Default:* always reachable from Home; no date gating in mock.
11. **No authentication or persistence beyond the device.** "I already have an account" goes straight to Home. *Default:* localStorage only; that button loads the demo state.
12. **Accessibility:** tertiary text `#7A808A` on `#F7F5F0` is ≈3.8:1, which fails WCAG AA for the 12–13px text it's used on. *Default:* darken it slightly to pass, keeping the same hue. Placeholder text is unaffected.
13. **Small copy drift.** For example, the task reads "Complete one exercise" on one screen and "Complete one practice exercise" on another. *Default:* one string from data.
14. **Hydration risk (technical):** persisted client state plus Next SSR can produce hydration mismatches. *Mitigation:* render store-dependent screens client-side behind a hydration gate.

## 10. Explicitly out of scope until you say otherwise

Real LLM calls, auth/accounts, a database, file upload, notifications, analytics, and any screen or feature not in the prototype.

## 11. Decisions needed before / during Phase 1

1. **Stack:** OK with Next.js + Tailwind v4 + Zustand + Playwright (dev)? Or do you prefer a Vite SPA?
2. **Desktop navigation (gap 9):** (a) faithful: nav switches the context panel only, with chat always central; or (b) faithful plus: clicking a nav item a second time (or an "Open full view" link in the panel) opens the full page in the main area, with the coach in the right panel.
3. **Career assets timing (gap 3):** (a) assets unlock when the project is complete, showing an "in progress" state until then; or (b) keep the demo seed with assets pre-generated, as in the prototype.
4. **"Coming soon" attach buttons (gap 7):** keep as disabled with that label, as in the prototype, or remove them?
5. **Mock content for missing items (gap 4):** OK for me to write it in the prototype's voice, flagged in code as mock?

## 12. Implementation sequence

| Phase | Scope | Done when (tested, not just written) |
|---|---|---|
| **1 Foundation** | Scaffold (Next, TS, Tailwind tokens, fonts, ESLint, Playwright), icons + CoachMark, all `ui/` + `chat/` primitives, AppShell (mobile tab bar, desktop sidebar/panel), all routes stubbed with headers/back nav, store skeleton + seeds + persistence + hydration gate, `CoachService` interface + mock | Every route renders at 390 and 1440 with correct nav; Playwright route smoke test passes; no console/type errors |
| **2 Onboarding** | 01–08 with full interactions; onboarding writes profile/facts; snapshot edits persist; path selection → goal → roadmap generation writes roadmap | Fresh run Welcome→Roadmap→Coach works end-to-end in Playwright on mobile |
| **3 Workspace** | 09 Coach (persistent home thread, branching replies, action effects), 10 Plan (hours, tasks, phases, skip), 11 Milestone (+ contextual sheet), 19 desktop chat + context panel | Task/hours changes reflect across Coach, Plan, desktop panel |
| **4 Practice & projects** | 12 Practice (hints, check, feedback, retry, finish → task tick), 13 Projects (queue/undo), 14 Workspace (steps, inline coach, submission) | Practice and submission flows complete; state propagates |
| **5 Progress & assets** | 15 AI review (improve/continue → step complete, skills → Shown), 16 Weekly (challenge → next week changes), 17 My Career (tabs, editable profile), 18 Assets | Skills distinguish reported / developing / demonstrated correctly from real state |
| **6 Polish** | Empty/loading/error states, focus & keyboard pass, contrast fixes, visual comparison against each artboard at 390 and 1440, full click-through of every button | Playwright suite covering every route + key flows; side-by-side fidelity check per screen |

After each phase I'll run the app, run the tests, fix what breaks, and report what's done and what remains.
