"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AnswerValue,
  Evaluation,
  ActionProposal,
  CoachContextKey,
  CoachEffect,
  CoachMessage,
  HoursPerWeek,
  OnboardingState,
  PlanAction,
  Profile,
  SituationId,
  WeekTask,
} from "@/domain/types";
import { demoUserData, emptyOnboarding, freshUserData, type UserData } from "@/data/seed";
import { getPath } from "@/data/paths";
import { getProject } from "@/data/projects";
import { coach } from "@/services/coach";
import type { CoachUserContext } from "@/services/coach/types";
import { onboardingCoach, type OnboardingInput } from "@/services/onboarding";
import { FINISH_EARLY, SKIP, canFinishEarly, withChips } from "@/features/onboarding/engine";
import { deriveFromAnswers, mergeReportedSkills, reportedSkill, skillId } from "@/features/onboarding/profile";
import { generateRoadmap, roadmapWeeks, scheduleRoadmap } from "@/features/roadmap/generate";
import { applyPlanAction, planFingerprint, previewAction, refreshSkillNotes, restoreMilestone, restorePhase, type ActionState } from "@/features/plan/actions";
import { allMilestones, currentWeek, totalWeeks, weekProgress } from "@/domain/selectors";
import { getMilestoneContent } from "@/data/milestones";
import { getPracticeSet } from "@/data/practice";
import { evaluateWrittenRemote, evaluator, needsReviewer, reviewProjectRemote } from "@/services/evaluation";
import { AIRequestError } from "@/services/ai/client";
import { fetchPathInsights } from "@/services/paths";
import { applyReviewToSkills, projectWork, workHash } from "@/features/review/evidence";
import { practiceStats, projectStats, projectSteps } from "@/domain/selectors";
import { recordPractice } from "@/features/skills/evidence";
import { hasSkill } from "@/features/onboarding/profile";
import { uid } from "@/lib/id";
import { lowerMid } from "@/lib/text";

export const STORE_KEY = "careerai:v1";
const STORE_VERSION = 5;

interface UiState {
  /** Desktop context panel open/closed (persisted preference). */
  panelOpen: boolean;
}

interface TransientState {
  /** Threads currently awaiting a coach reply. Not persisted. */
  pending: Record<string, boolean>;
  /** Onboarding coach is replying. Not persisted. */
  onboardingPending: boolean;
  toast: { id: string; text: string } | null;
  /** AI requests in flight, by key ("practice:<set>:<exercise>", "review:<project>"). Not persisted. */
  aiPending: Record<string, boolean>;
  /** Plain-language AI errors by the same keys. Not persisted. */
  aiErrors: Record<string, string>;
}

interface Actions {
  /* lifecycle */
  loadDemo: () => void;
  /** Clears the whole journey (profile, onboarding, goal, roadmap, progress). */
  resetJourney: () => void;

  /* onboarding */
  chooseSituation: (situation: SituationId) => void;
  /** Begin (or resume) the conversation for the chosen situation. */
  startOnboarding: () => void;
  answerOnboarding: (text: string) => Promise<void>;
  skipOnboardingQuestion: () => Promise<void>;
  finishOnboardingEarly: () => Promise<void>;
  undoOnboardingAnswer: () => void;
  /** After onboarding is done, questions in the same conversation go to the coach. */
  askAfterOnboarding: (text: string) => Promise<void>;

  /* profile & snapshot */
  updateProfile: (patch: Partial<Profile>) => void;
  addReportedSkill: (name: string) => void;
  removeSkill: (id: string) => void;

  /* exploration & goal */
  selectPath: (pathId: string) => void;
  /** Sets the goal and generates the personal roadmap. */
  confirmGoal: (pathId: string) => void;
  markRoadmapRevealed: () => void;

  /* plan */
  /** Learn tasks complete/reopen their milestone; practice and project tasks toggle on their own. */
  toggleWeekTask: (task: WeekTask) => void;
  setHours: (hours: HoursPerWeek) => void;
  /** Apply a plan change the user chose directly (pace control, skip confirmation). */
  applyPlanAction: (action: PlanAction) => void;
  restorePhase: (phaseId: string) => void;
  restoreMilestone: (milestoneId: string) => void;

  /* milestones */
  startMilestone: (id: string) => void;
  /** Deliberate completion only (button or its weekly task). */
  completeMilestone: (id: string) => void;
  reopenMilestone: (id: string) => void;
  toggleCriterion: (id: string, index: number) => void;
  toggleResource: (id: string, resourceId: string) => void;

  /* practice */
  startPractice: (setId: string) => void;
  setPracticeIndex: (setId: string, index: number) => void;
  takePracticeHint: (setId: string, exerciseId: string) => void;
  /** Choice/numeric answers are checked instantly; written answers go to the reviewer (async). */
  submitPracticeAnswer: (setId: string, exerciseId: string, answer: AnswerValue) => Promise<void>;
  /** For answers the rubric can't assess reliably: the user reviews against the model answer. */
  selfReviewExercise: (setId: string, exerciseId: string, criteriaIds: string[]) => void;

  /* projects */
  startProject: (projectId: string) => void;
  saveStepAnswers: (projectId: string, stepId: string, answers: Record<string, string>) => void;
  takeStepHint: (projectId: string, stepId: string) => void;
  /** Reviews the step's saved work (rule-based) and marks it complete. */
  completeStep: (projectId: string, stepId: string) => void;
  /** Reopen a completed step to edit it (answers and review are kept). */
  reopenStep: (projectId: string, stepId: string) => void;
  /** Submit a fully completed project: creates an evidence record. */
  submitProject: (projectId: string) => void;
  /** Whole-project review (AI, or scripted in demo mode). Applies skill evidence by rule. */
  requestProjectReview: (projectId: string) => Promise<void>;
  clearAiError: (key: string) => void;

  /* explore */
  /** AI ranking and wording for the Explore cards, for the inputs identified by `key` (see pathsKey). */
  requestPathInsights: (key: string) => Promise<void>;

  /* coach */
  sendToCoach: (key: CoachContextKey, text: string, opts?: { title?: string; onEffect?: (e: CoachEffect) => void }) => Promise<void>;
  /** The user's decision on a proposed plan change. Applies it only on "apply". */
  decideProposal: (key: CoachContextKey, messageId: string, decision: "apply" | "cancel") => void;
  /** Re-send the last message of a thread whose reply failed. */
  retryCoach: (key: CoachContextKey) => Promise<void>;
  coachContext: () => CoachUserContext;

  /* ui */
  setPanelOpen: (open: boolean) => void;
  showToast: (text: string) => void;
  dismissToast: () => void;
}

export type AppState = UserData & { ui: UiState } & TransientState & Actions;

const now = () => new Date().toISOString();
const coachMsg = (text: string, action?: CoachMessage["action"]): CoachMessage => ({ id: uid(), role: "coach", text, action, at: now() });
const userMsg = (text: string): CoachMessage => ({ id: uid(), role: "user", text, at: now() });
const reportedNames = (s: Pick<UserData, "skills">) => s.skills.filter((k) => k.status === "reported").map((k) => k.name);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      /** Bumped on reset/demo load so in-flight replies from an old journey are discarded. */
      let generation = 0;

      /** Run one onboarding turn through the service and apply its result. */
      const onboardingStep = async (input: OnboardingInput, userText?: string) => {
        const s = get();
        if (s.onboardingPending || s.onboarding.status !== "in_progress") return;
        const before = s.onboarding;
        const userIndex = before.messages.length;
        if (userText) {
          set({ onboarding: { ...before, messages: [...before.messages, userMsg(userText)], chips: [] }, onboardingPending: true });
        } else {
          set({ onboardingPending: true });
        }

        const gen = generation;
        try {
          const turn = await onboardingCoach.respond(before, get().profile, reportedNames(get()), input);
          if (gen !== generation) return;
          const cur = get().onboarding;
          const answers = turn.answer ? [...cur.answers, { ...turn.answer, id: uid(), messageIndex: userIndex, chips: before.chips }] : cur.answers;
          const next: OnboardingState = {
            ...cur,
            messages: [...cur.messages, ...turn.messages.map((t) => coachMsg(t))],
            answers,
            currentSlot: turn.nextSlot,
            chips: turn.chips,
            clarified: turn.clarified ? [...cur.clarified, turn.clarified] : cur.clarified,
            status: turn.done ? "done" : "in_progress",
          };
          set({ onboarding: next, ...rebuildFromAnswers(next, get()) });
        } finally {
          set({ onboardingPending: false });
        }
      };

      const planOf = (s: UserData): ActionState => ({
        roadmap: s.roadmap,
        hoursPerWeek: s.hoursPerWeek,
        milestoneStatus: s.milestoneStatus,
        milestoneOrder: s.milestoneOrder,
        milestoneProgress: s.milestoneProgress,
        taskDone: s.taskDone,
        goal: s.goal,
        skills: s.skills,
        practice: s.practice,
        projects: s.projects,
      });

      const toProposal = (action: PlanAction, basis: string): ActionProposal | null => {
        const p = previewAction(planOf(get()), action);
        if (!p.ok) return null;
        return { id: uid(), action, title: p.title, summary: p.summary, changes: p.changes, status: "pending", basis };
      };

      const aiMessage = (err: unknown, fallback: string) => (err instanceof AIRequestError ? err.message : fallback);
      const setAi = (key: string, pending: boolean, error?: string) =>
        set((s) => {
          const aiErrors = { ...s.aiErrors };
          if (error) aiErrors[key] = error;
          else delete aiErrors[key];
          return { aiPending: { ...s.aiPending, [key]: pending }, aiErrors };
        });
      const learner = () => {
        const s = get();
        return { role: s.profile.role, goal: s.goal ? (getPath(s.goal.pathId)?.name ?? null) : null };
      };

      /** One coach request for the thread's latest user message. */
      const requestCoach = async (key: CoachContextKey, text: string, opts?: { onEffect?: (e: CoachEffect) => void }) => {
        set((s) => ({ pending: { ...s.pending, [key]: true } }));
        const gen = generation;
        // The plan version this reply is based on; proposals made against it go stale if it changes.
        const basis = planFingerprint(planOf(get()));
        try {
          const reply = await coach.reply({ context: key, user: get().coachContext(), text, history: get().threads[key].messages });
          // A reset or demo load happened while waiting: drop the reply.
          if (gen !== generation) return;
          const coachMsgs = reply.messages.map((m) => coachMsg(m.text, m.action));
          let proposal = reply.proposals?.map((a) => toProposal(a, basis)).find((p): p is ActionProposal => !!p);
          if (proposal && planFingerprint(planOf(get())) !== basis) {
            proposal = { ...proposal, status: "expired" };
            coachMsgs.push(coachMsg("Your plan changed while I was replying, so that suggestion no longer applies. Ask me again and I'll look at it fresh."));
          }
          const at = proposal ? coachMsgs.findLastIndex((m) => !m.text.startsWith("Your plan changed while")) : -1;
          if (proposal && at >= 0) coachMsgs[at] = { ...coachMsgs[at], proposal };
          set((s) => {
            const thread = s.threads[key];
            return {
              threads: {
                ...s.threads,
                [key]: { ...thread, messages: [...thread.messages, ...coachMsgs], chips: reply.chips ?? null, updatedAt: now() },
              },
            };
          });
          reply.effects?.forEach((e) => opts?.onEffect?.(e));
        } catch (err) {
          if ((err as Error).name !== "AbortError" && gen === generation) {
            const retryable = err instanceof AIRequestError ? err.retryable : true;
            const failMsg: CoachMessage = { ...coachMsg(aiMessage(err, "Sorry, I couldn't reply just now. Try sending that again.")), retry: retryable };
            set((s) => ({
              threads: { ...s.threads, [key]: { ...s.threads[key], messages: [...s.threads[key].messages, failMsg], chips: null } },
            }));
          }
        } finally {
          if (gen === generation) set((s) => ({ pending: { ...s.pending, [key]: false } }));
        }
      };

      /** Appends a toast when the user just finished the week's last task. */
      const weekDoneToast = (before: UserData, after: UserData) => {
        const b = weekProgress(planOf(before));
        const a = weekProgress(planOf(after));
        if (a.total > 0 && a.done === a.total && b.done < b.total && currentWeek(planOf(before)) === currentWeek(planOf(after))) {
          return { toast: { id: uid(), text: `Week ${currentWeek(planOf(after))} done. Nice work.` } };
        }
        return {};
      };

      /** When a practice set's last exercise is done: record evidence and practised skills once. */
      const checkPracticeComplete = (setId: string) => {
        const s = get();
        const set = getPracticeSet(setId);
        const prog = s.practice[setId];
        if (!set || !prog || prog.completedAt) return;
        const stats = practiceStats(set, prog);
        if (!stats.complete) return;
        const at = now();
        const outcomes = set.exercises.map((e) => {
          const atts = prog.exercises[e.id]?.attempts ?? [];
          return atts.some((a) => a.evaluation.outcome === "strong") ? "strong" : atts.some((a) => a.evaluation.outcome === "partial") ? "partial" : "reviewed";
        });
        const count = (o: string) => outcomes.filter((x) => x === o).length;
        const record = {
          id: uid(),
          kind: "practice_set" as const,
          refId: setId,
          title: set.title,
          skills: set.skills,
          detail: `${stats.total} of ${stats.total} exercises`,
          review: [
            `${count("strong")} strong, ${count("partial")} partly there, ${count("reviewed")} self-reviewed`,
            `${stats.attempts} attempt${stats.attempts === 1 ? "" : "s"} and ${stats.hints} hint${stats.hints === 1 ? "" : "s"} in total`,
          ],
          completedAt: at,
          simulated: true as const,
        };
        set_({
          practice: { ...s.practice, [setId]: { ...prog, completedAt: at } },
          evidence: [...s.evidence, record],
          skills: recordPractice(s.skills, set.skills, { kind: "practice_set", refId: setId, label: set.title, at }),
          journey: [...s.journey, { id: uid(), text: `Completed the practice set "${set.title}"`, at }],
          toast: { id: uid(), text: `Practice set complete. ${set.skills.join(", ")} marked as practised.` },
        });
      };
      const set_ = (patch: Partial<AppState>) => set(patch);

      const updateExercise = (setId: string, exerciseId: string, fn: (e: AppState["practice"][string]["exercises"][string]) => AppState["practice"][string]["exercises"][string]) =>
        set((s) => {
          const prog = s.practice[setId] ?? { startedAt: now(), currentIndex: 0, exercises: {} };
          const cur = prog.exercises[exerciseId] ?? { attempts: [], hintsUsed: 0 };
          return { practice: { ...s.practice, [setId]: { ...prog, exercises: { ...prog.exercises, [exerciseId]: fn(cur) } } } };
        });

      const updateStep = (projectId: string, stepId: string, fn: (p: AppState["projects"][string]["steps"][string]) => AppState["projects"][string]["steps"][string]) =>
        set((s) => {
          const proj = s.projects[projectId] ?? { projectId, status: "active" as const, startedAt: now(), steps: {} };
          const cur = proj.steps[stepId] ?? { answers: {}, hintsUsed: 0 };
          const status = proj.status === "recommended" || proj.status === "queued" ? "active" : proj.status;
          return { projects: { ...s.projects, [projectId]: { ...proj, status, startedAt: proj.startedAt ?? now(), steps: { ...proj.steps, [stepId]: fn(cur) } } } };
        });

      /** Profile, reported skills and pace = base + this conversation's answers. */
      const rebuildFromAnswers = (ob: OnboardingState, s: UserData) => {
        if (!ob.base) return {};
        const live = ob.answers.filter((a) => !a.carried);
        const d = deriveFromAnswers(ob.base.profile, live);
        const skillNames = Array.from(new Set([...ob.base.skills, ...d.skills]));
        return {
          profile: { ...d.profile, situation: s.profile.situation },
          skills: mergeReportedSkills(s.skills, skillNames),
          hoursPerWeek: d.hours ?? ob.base.hours,
          hoursConfirmed: d.hours ? true : ob.base.hoursConfirmed,
        };
      };

      return {
        ...freshUserData(),
        ui: { panelOpen: true },
        pending: {},
        onboardingPending: false,
        toast: null,
        aiPending: {},
        aiErrors: {},

        loadDemo: () => {
          generation += 1;
          set({ ...demoUserData(), pending: {}, onboardingPending: false, aiPending: {}, aiErrors: {} });
        },
        resetJourney: () => {
          generation += 1;
          set({ ...freshUserData(), pending: {}, onboardingPending: false, aiPending: {}, aiErrors: {} });
        },

        /* ---------------- onboarding ---------------- */

        chooseSituation: (situation) =>
          set((s) => {
            const threads = { ...s.threads };
            if (situation === "talk" && !threads.home?.messages.length) {
              threads.home = {
                key: "home",
                title: "Coach",
                chips: null,
                updatedAt: now(),
                messages: [coachMsg("Your coach is ready. No agenda, just talk. What's on your mind?")],
              };
            }
            return { profile: { ...s.profile, situation }, threads };
          }),

        startOnboarding: () => {
          const s = get();
          const situation = s.profile.situation ?? "explore";
          const ob = s.onboarding;
          // Resume the same conversation if nothing changed.
          if (ob.status !== "not_started" && ob.situation === situation) return;

          // New or changed situation: start a fresh conversation, keeping what we already know.
          const fresh: OnboardingState = {
            ...emptyOnboarding(),
            status: "in_progress",
            situation,
            answers: ob.answers.map((a) => ({ ...a, carried: true })),
            base: { profile: s.profile, skills: reportedNames(s), hours: s.hoursPerWeek, hoursConfirmed: s.hoursConfirmed },
          };
          set({
            onboarding: fresh,
            onboardingPending: true,
            journey: s.journey.length ? s.journey : [{ id: uid(), text: "Started working with your coach", at: now() }],
          });
          const gen = generation;
          void onboardingCoach
            .respond(fresh, s.profile, reportedNames(s), { kind: "start" })
            .then((turn) => {
              if (gen !== generation) return;
              set((cur) => ({
                onboarding: {
                  ...cur.onboarding,
                  messages: turn.messages.map((t) => coachMsg(t)),
                  currentSlot: turn.nextSlot,
                  chips: turn.chips,
                  status: turn.done ? "done" : "in_progress",
                },
              }));
            })
            .finally(() => {
              if (gen === generation) set({ onboardingPending: false });
            });
        },

        answerOnboarding: (text) => {
          const t = text.trim();
          if (!t) return Promise.resolve();
          if (t === FINISH_EARLY) return onboardingStep({ kind: "finish" }, FINISH_EARLY);
          if (t === SKIP) return onboardingStep({ kind: "skip" }, SKIP);
          return onboardingStep({ kind: "answer", text: t }, t);
        },
        skipOnboardingQuestion: () => onboardingStep({ kind: "skip" }, SKIP),
        finishOnboardingEarly: () => onboardingStep({ kind: "finish" }, FINISH_EARLY),

        undoOnboardingAnswer: () => {
          const s = get();
          if (s.onboardingPending) return;
          const ob = s.onboarding;
          const last = [...ob.answers].reverse().find((a) => !a.carried);
          if (!last) return;
          const answers = ob.answers.filter((a) => a.id !== last.id);
          const rebuilt = { ...ob, answers };
          const derived = rebuildFromAnswers(rebuilt, s);
          const profile = (derived.profile ?? s.profile) as Profile;
          const ctx = {
            situation: ob.situation ?? "explore",
            profile,
            skills: (derived.skills ?? s.skills).filter((k) => k.status === "reported").map((k) => k.name),
            answers,
          };
          set({
            onboarding: {
              ...rebuilt,
              messages: ob.messages.slice(0, last.messageIndex),
              currentSlot: last.slot,
              chips: last.chips ? [...last.chips.filter((c) => c !== FINISH_EARLY), ...(canFinishEarly(ctx, last.slot) ? [FINISH_EARLY] : [])] : withChips(ctx, last.slot),
              status: "in_progress",
            },
            ...derived,
          });
        },

        askAfterOnboarding: async (text) => {
          const t = text.trim();
          const s = get();
          if (!t || s.onboardingPending || s.onboarding.status !== "done") return;
          const gen = generation;
          set({ onboarding: { ...s.onboarding, messages: [...s.onboarding.messages, userMsg(t)] }, onboardingPending: true });
          try {
            const reply = await coach.reply({ context: "snapshot", user: get().coachContext(), text: t, history: get().onboarding.messages });
            if (gen !== generation) return;
            set((cur) => ({
              onboarding: { ...cur.onboarding, messages: [...cur.onboarding.messages, ...reply.messages.map((m) => coachMsg(m.text, m.action))] },
            }));
          } finally {
            set({ onboardingPending: false });
          }
        },

        /* ---------------- profile ---------------- */

        updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),

        addReportedSkill: (name) =>
          set((s) => {
            const n = name.trim();
            if (!n || s.skills.some((k) => k.id === skillId(n))) return {};
            return { skills: [...s.skills, reportedSkill(n)] };
          }),

        removeSkill: (id) => set((s) => ({ skills: s.skills.filter((k) => k.id !== id) })),

        /* ---------------- exploration & goal ---------------- */

        selectPath: (pathId) => set({ selectedPathId: pathId }),

        confirmGoal: (pathId) => {
          const s = get();
          const path = getPath(pathId);
          if (!path) return;
          const roadmap = generateRoadmap(path, s.skills, s.profile.learningStyle, now());
          const schedule = scheduleRoadmap(roadmap, s.hoursPerWeek);

          const milestoneStatus: UserData["milestoneStatus"] = {};
          roadmap.phases.forEach((p) => p.milestones.forEach((m) => (milestoneStatus[m.id] = "up_next")));
          milestoneStatus[roadmap.phases[0].milestones[0].id] = "in_progress";

          // Developing skills = everything on the roadmap the user doesn't already have.
          const developing = roadmap.phases.flatMap((p, i) =>
            p.skills
              .filter((k) => !hasSkill(s.skills, k.aliases))
              .map((k) => ({
                id: skillId(k.name),
                name: k.name,
                status: "developing" as const,
                note: `Phase ${i + 1} · ${schedule[i].label}`,
                evidence: [],
              })),
          );
          const kept = s.skills.filter((k) => k.status !== "developing");
          const keptIds = new Set(kept.map((k) => k.id));

          // The path's project becomes active. Other projects with saved work stay in progress
          // (work is never lost); untouched ones go back to recommendations.
          const projects = { ...s.projects };
          for (const p of Object.values(projects)) {
            if (p.status === "active" && p.projectId !== path.projectId) {
              const started = Object.values(p.steps).some((x) => x.completedAt || Object.values(x.answers).some((a) => a.trim()));
              if (!started) projects[p.projectId] = { ...p, status: "recommended" };
            }
          }
          const content = getProject(path.projectId);
          const existing = projects[path.projectId];
          if (content && existing?.status !== "active" && existing?.status !== "done") {
            projects[path.projectId] = { projectId: path.projectId, status: "active", startedAt: now(), steps: existing?.steps ?? {} };
          }

          const weeks = roadmapWeeks(roadmap, s.hoursPerWeek);
          const first = roadmap.phases[0];
          const home = s.threads.home;
          const readyMsg = coachMsg(`Your roadmap to ${path.name} is ready: ${weeks} weeks at ${s.hoursPerWeek} hrs a week. We'll start with ${lowerMid(first.shortTitle)}.`, {
            kicker: "Your first step",
            title: first.milestones[0].title,
            meta: `About ${first.milestones[0].hours} hrs · Week 1`,
            cta: "View plan",
            href: "/plan",
          });

          set({
            goal: { pathId, chosenAt: now() },
            selectedPathId: pathId,
            roadmap,
            milestoneStatus,
            milestoneOrder: {},
            milestoneProgress: {},
            taskDone: {},
            skills: [...kept, ...developing.filter((d) => !keptIds.has(d.id))],
            projects,
            threads: {
              ...s.threads,
              home: home
                ? { ...home, messages: [...home.messages, readyMsg], chips: null, updatedAt: now() }
                : { key: "home", title: "Coach", chips: null, updatedAt: now(), messages: [readyMsg] },
            },
            journey: [
              ...s.journey,
              { id: uid(), text: `Chose ${path.name} as your goal`, at: now() },
              { id: uid(), text: "Built your personal roadmap", at: now() },
            ],
          });
        },

        markRoadmapRevealed: () => set((s) => (s.roadmap ? { roadmap: { ...s.roadmap, revealed: true } } : {})),

        /* ---------------- plan ---------------- */

        toggleWeekTask: (task) => {
          if (!task.toggleable) return;
          if (task.kind === "learn" && task.milestoneId) {
            if (task.status === "done") get().reopenMilestone(task.milestoneId);
            else get().completeMilestone(task.milestoneId);
            return;
          }
          const before = get();
          set((s) => ({ taskDone: { ...s.taskDone, [task.id]: task.status !== "done" } }));
          set(weekDoneToast(before, get()));
        },

        setHours: (hours) => get().applyPlanAction({ type: "setHours", hours }),

        applyPlanAction: (action) => {
          const s = get();
          const preview = previewAction(planOf(s), action);
          if (!preview.ok) return;
          set({ ...applyPlanAction(planOf(s), action) });
          const weeks = totalWeeks(planOf(get()));
          const text =
            action.type === "setHours"
              ? `Plan updated: ${weeks} weeks at ${action.hours} hrs a week.`
              : action.type === "skipPhase"
                ? `Skipped. Your plan is now ${weeks} weeks.`
                : action.type === "skipMilestone"
                  ? `Milestone skipped. Your plan is now ${weeks} weeks.`
                  : "Order updated.";
          // Pace changes from the roadmap's first view don't need a toast.
          if (s.roadmap?.revealed !== false) get().showToast(text);
        },

        restorePhase: (phaseId) => {
          set({ ...restorePhase(planOf(get()), phaseId) });
          get().showToast(`Restored. Your plan is now ${totalWeeks(planOf(get()))} weeks.`);
        },

        restoreMilestone: (milestoneId) => {
          set({ ...restoreMilestone(planOf(get()), milestoneId) });
          get().showToast(`Restored. Your plan is now ${totalWeeks(planOf(get()))} weeks.`);
        },

        /* ---------------- milestones ---------------- */

        startMilestone: (id) =>
          set((s) => (s.milestoneStatus[id] === "up_next" || !s.milestoneStatus[id] ? { milestoneStatus: { ...s.milestoneStatus, [id]: "in_progress" } } : {})),

        completeMilestone: (id) => {
          const before = get();
          const st = before.milestoneStatus[id];
          if (st === "done" || st === "skipped") return;
          const entry = allMilestones(before).find((x) => x.milestone.id === id);
          if (!entry) return;
          set((s) => ({
            milestoneStatus: { ...s.milestoneStatus, [id]: "done" },
            journey: [...s.journey, { id: uid(), text: `Completed "${entry.milestone.title}"`, at: now() }],
          }));
          const after = get();
          set({ skills: refreshSkillNotes(planOf(after)) });
          const weekToast = weekDoneToast(before, after);
          if ("toast" in weekToast) set(weekToast);
          else get().showToast(`"${entry.milestone.title}" complete.`);
        },

        reopenMilestone: (id) =>
          set((s) => {
            if (s.milestoneStatus[id] !== "done") return {};
            const journey = [...s.journey];
            const idx = journey.map((j) => j.text).lastIndexOf(`Completed "${allMilestones(s).find((x) => x.milestone.id === id)?.milestone.title}"`);
            if (idx >= 0) journey.splice(idx, 1);
            return { milestoneStatus: { ...s.milestoneStatus, [id]: "in_progress" }, journey };
          }),

        toggleCriterion: (id, index) =>
          set((s) => {
            const total = getMilestoneContent(id)?.criteria.length ?? 0;
            const cur = s.milestoneProgress[id] ?? { criteria: [], resources: [] };
            const criteria = Array.from({ length: total }, (_, i) => !!cur.criteria[i]);
            criteria[index] = !criteria[index];
            const milestoneStatus = s.milestoneStatus[id] === "up_next" ? { ...s.milestoneStatus, [id]: "in_progress" as const } : s.milestoneStatus;
            return { milestoneProgress: { ...s.milestoneProgress, [id]: { ...cur, criteria } }, milestoneStatus };
          }),

        toggleResource: (id, resourceId) =>
          set((s) => {
            const cur = s.milestoneProgress[id] ?? { criteria: [], resources: [] };
            const has = cur.resources.includes(resourceId);
            const resources = has ? cur.resources.filter((r) => r !== resourceId) : [...cur.resources, resourceId];
            const milestoneStatus = s.milestoneStatus[id] === "up_next" ? { ...s.milestoneStatus, [id]: "in_progress" as const } : s.milestoneStatus;
            return { milestoneProgress: { ...s.milestoneProgress, [id]: { ...cur, resources } }, milestoneStatus };
          }),

        /* ---------------- practice ---------------- */

        startPractice: (setId) =>
          set((s) => (s.practice[setId] || !getPracticeSet(setId) ? {} : { practice: { ...s.practice, [setId]: { startedAt: now(), currentIndex: 0, exercises: {} } } })),

        setPracticeIndex: (setId, index) =>
          set((s) => {
            const prog = s.practice[setId];
            const total = getPracticeSet(setId)?.exercises.length ?? 0;
            if (!prog) return {};
            return { practice: { ...s.practice, [setId]: { ...prog, currentIndex: Math.max(0, Math.min(total - 1, index)) } } };
          }),

        takePracticeHint: (setId, exerciseId) => {
          const ex = getPracticeSet(setId)?.exercises.find((e) => e.id === exerciseId);
          if (!ex) return;
          get().startPractice(setId);
          updateExercise(setId, exerciseId, (e) => ({ ...e, hintsUsed: Math.min(ex.hints.length, e.hintsUsed + 1) }));
        },

        submitPracticeAnswer: async (setId, exerciseId, answer) => {
          const ex = getPracticeSet(setId)?.exercises.find((e) => e.id === exerciseId);
          if (!ex) return;
          get().startPractice(setId);
          if (!needsReviewer(ex) || (answer.type !== "text" && answer.type !== "structured")) {
            const evaluation: Evaluation = evaluator.exercise(ex, answer);
            updateExercise(setId, exerciseId, (e) => ({ ...e, attempts: [...e.attempts, { at: now(), answer, evaluation, hintsUsed: e.hintsUsed }] }));
            checkPracticeComplete(setId);
            return;
          }
          const key = `practice:${setId}:${exerciseId}`;
          if (get().aiPending[key]) return; // one review at a time per exercise
          setAi(key, true);
          const gen = generation;
          const prog = get().practice[setId]?.exercises[exerciseId];
          const prev = prog?.attempts[prog.attempts.length - 1];
          try {
            const evaluation = await evaluateWrittenRemote({
              setId,
              exerciseId,
              answer,
              hintsUsed: prog?.hintsUsed ?? 0,
              previous: prev ? { outcome: prev.evaluation.outcome, missed: prev.evaluation.missed.slice(0, 5) } : null,
              learner: learner(),
            });
            if (gen !== generation) return;
            updateExercise(setId, exerciseId, (e) => ({ ...e, attempts: [...e.attempts, { at: now(), answer, evaluation, hintsUsed: e.hintsUsed }] }));
            setAi(key, false);
            checkPracticeComplete(setId);
          } catch (err) {
            if (gen !== generation || (err as Error).name === "AbortError") return;
            setAi(key, false, aiMessage(err, "I couldn't review that just now. Your answer is still here; try again."));
          }
        },

        selfReviewExercise: (setId, exerciseId, criteriaIds) => {
          updateExercise(setId, exerciseId, (e) => (e.attempts.length ? { ...e, selfReviewed: criteriaIds } : e));
          checkPracticeComplete(setId);
        },

        /* ---------------- projects ---------------- */

        startProject: (projectId) =>
          set((s) => {
            if (!getProject(projectId)) return {};
            const cur = s.projects[projectId];
            if (cur?.status === "active" || cur?.status === "done") return {};
            return { projects: { ...s.projects, [projectId]: { projectId, status: "active", startedAt: now(), steps: cur?.steps ?? {} } } };
          }),

        saveStepAnswers: (projectId, stepId, answers) =>
          updateStep(projectId, stepId, (p) => ({ ...p, answers: { ...p.answers, ...answers }, savedAt: now() })),

        takeStepHint: (projectId, stepId) => {
          const def = getProject(projectId)?.steps.find((x) => x.id === stepId);
          if (!def) return;
          updateStep(projectId, stepId, (p) => ({ ...p, hintsUsed: Math.min(def.hints.length, p.hintsUsed + 1) }));
        },

        completeStep: (projectId, stepId) => {
          const content = getProject(projectId);
          const def = content?.steps.find((x) => x.id === stepId);
          if (!content || !def) return;
          const view = projectSteps(content, get().projects[projectId]).find((v) => v.def.id === stepId);
          if (!view || view.state === "locked" || view.state === "complete") return;
          const answers = view.progress?.answers ?? {};
          if (!def.prompts.every((p) => (answers[p.id] ?? "").trim())) return;
          const review = evaluator.step(def, answers);
          const at = now();
          updateStep(projectId, stepId, (p) => ({ ...p, completedAt: at, review }));
          // Tick only the milestone checks this step is explicitly mapped to.
          if (def.ticks?.length) {
            set((s) => {
              const mp = { ...s.milestoneProgress };
              for (const t of def.ticks!) {
                const total = getMilestoneContent(t.milestoneId)?.criteria.length ?? 0;
                const cur = mp[t.milestoneId] ?? { criteria: [], resources: [] };
                const criteria = Array.from({ length: total }, (_, i) => !!cur.criteria[i]);
                criteria[t.criterionIndex] = true;
                mp[t.milestoneId] = { ...cur, criteria };
              }
              return { milestoneProgress: mp };
            });
          }
          get().showToast(`Step ${view.index + 1} complete: ${def.title}.`);
        },

        reopenStep: (projectId, stepId) =>
          updateStep(projectId, stepId, (p) => {
            const { completedAt: _c, ...rest } = p;
            void _c;
            return rest;
          }),

        submitProject: (projectId) => {
          const s = get();
          const content = getProject(projectId);
          const proj = s.projects[projectId];
          if (!content || !proj) return;
          const stats = projectStats(content, proj);
          if (!stats.complete) return;
          const reviews = content.steps.map((d) => proj.steps[d.id]?.review).filter((r): r is Evaluation => !!r);
          const assessed = reviews.filter((r) => r.outcome !== "unclear");
          const score = assessed.length ? assessed.reduce((n, r) => n + r.score, 0) / assessed.length : 0;
          const outcome: Evaluation["outcome"] = !assessed.length ? "unclear" : score >= 0.75 ? "strong" : score >= 0.4 ? "partial" : "needs_work";
          const review: Evaluation = {
            outcome,
            score,
            headline: outcome === "strong" ? "A strong, well-evidenced analysis" : outcome === "partial" ? "A solid analysis with a few gaps" : outcome === "unclear" ? "Submitted for your own review" : "Submitted, with important gaps",
            didWell: Array.from(new Set(reviews.flatMap((r) => r.didWell))).slice(0, 4),
            missed: Array.from(new Set(reviews.flatMap((r) => r.missed))).slice(0, 4),
            method: "rubric",
            limitation: "Rule-based check of your written steps, not a human or AI review.",
          };
          const at = now();
          const last = content.steps[content.steps.length - 1];
          const lastAnswers = proj.steps[last.id]?.answers ?? {};
          const submittedWork = last.prompts.map((p) => ({ label: p.label, text: lastAnswers[p.id] ?? "" })).filter((w) => w.text.trim());
          const record = {
            id: uid(),
            kind: "project" as const,
            refId: projectId,
            title: content.title,
            skills: content.skills,
            detail: `${stats.total} of ${stats.total} steps · simulated project`,
            review: [review.headline, ...review.didWell.slice(0, 2)],
            submittedWork,
            completedAt: at,
            simulated: true as const,
          };
          set({
            projects: { ...s.projects, [projectId]: { ...proj, status: "done", finishedAt: at, submission: { submittedAt: at, review } } },
            evidence: [...s.evidence.filter((e) => !(e.kind === "project" && e.refId === projectId)), record],
            skills: recordPractice(s.skills, content.skills, { kind: "project", refId: projectId, label: `${content.title} (simulated project)`, at }),
            journey: [...s.journey, { id: uid(), text: `Submitted the project "${content.title}"`, at }],
            toast: { id: uid(), text: "Project submitted. It's saved as evidence of practice." },
          });
        },

        requestProjectReview: async (projectId) => {
          const content = getProject(projectId);
          const proj = get().projects[projectId];
          if (!content || !proj) return;
          const key = `review:${projectId}`;
          if (get().aiPending[key]) return;
          const work = projectWork(content, proj);
          const completedStepIds = projectSteps(content, proj).filter((v) => v.state === "complete").map((v) => v.def.id);
          if (!completedStepIds.length) return;
          setAi(key, true);
          const gen = generation;
          try {
            const review = await reviewProjectRemote({ projectId, work, completedStepIds, submitted: !!proj.submission, learner: learner() });
            if (gen !== generation) return;
            const s = get();
            const cur = s.projects[projectId];
            if (!cur) return;
            // Skill evidence counts only for the exact work that was reviewed.
            const current = workHash(projectWork(content, cur)) === review.workHash;
            const apply = review.mode === "ai" && current;
            const demonstrated = review.skills.filter((k) => k.level === "demonstrated").map((k) => k.skill);
            const aiReviewed = review.skills.filter((k) => k.level === "ai_reviewed" || k.level === "demonstrated").map((k) => k.skill);
            set({
              projects: { ...s.projects, [projectId]: { ...cur, aiReview: review } },
              skills: apply ? applyReviewToSkills(s.skills, content, review) : s.skills,
              evidence: apply
                ? s.evidence.map((e) => (e.kind === "project" && e.refId === projectId ? { ...e, aiReview: { reviewedAt: review.reviewedAt, headline: review.headline, demonstrated, aiReviewed } } : e))
                : s.evidence,
              journey: apply ? [...s.journey, { id: uid(), text: `Got an AI review of "${content.title}"`, at: review.reviewedAt }] : s.journey,
            });
            setAi(key, false);
          } catch (err) {
            if (gen !== generation || (err as Error).name === "AbortError") return;
            setAi(key, false, aiMessage(err, "I couldn't review your project just now. Your work is safe; try again."));
          }
        },

        clearAiError: (key) => set((s) => {
          const aiErrors = { ...s.aiErrors };
          delete aiErrors[key];
          return { aiErrors };
        }),

        /* ---------------- explore ---------------- */

        requestPathInsights: async (key) => {
          const s = get();
          if (s.aiPending.paths || s.pathInsights?.key === key) return;
          setAi("paths", true);
          const gen = generation;
          try {
            const res = await fetchPathInsights({ profile: s.profile, skills: s.skills, hours: s.hoursPerWeek });
            if (gen !== generation) return;
            set({ pathInsights: { key: res.key, paths: res.paths } });
            setAi("paths", false);
          } catch (err) {
            // The cards fall back to the rule-based wording; nothing to show the user.
            if (gen === generation) setAi("paths", false, aiMessage(err, "Couldn't personalise paths."));
          }
        },

        /* ---------------- coach ---------------- */

        coachContext: () => {
          const s = get();
          return {
            profile: s.profile,
            skills: s.skills,
            goalPathId: s.goal?.pathId ?? null,
            selectedPathId: s.selectedPathId,
            hours: s.hoursPerWeek,
            roadmapWeeks: s.roadmap ? totalWeeks(planOf(s)) : 0,
            plan: planOf(s),
          };
        },

        decideProposal: (key, messageId, decision) => {
          const s = get();
          const thread = s.threads[key];
          const msg = thread?.messages.find((m) => m.id === messageId);
          const proposal = msg?.proposal;
          if (!thread || !proposal || proposal.status !== "pending") return;

          const setStatus = (status: ActionProposal["status"], follow: string) =>
            set((cur) => {
              const t = cur.threads[key];
              return {
                threads: {
                  ...cur.threads,
                  [key]: {
                    ...t,
                    messages: [...t.messages.map((m) => (m.id === messageId ? { ...m, proposal: { ...proposal, status } } : m)), coachMsg(follow)],
                    chips: null,
                    updatedAt: now(),
                  },
                },
              };
            });

          if (decision === "cancel") {
            setStatus("cancelled", "No problem. Your plan stays exactly as it is.");
            return;
          }
          // Re-check against the current plan: it may have changed since the proposal was made.
          const preview = previewAction(planOf(s), proposal.action);
          const stale = !!proposal.basis && proposal.basis !== planFingerprint(planOf(s));
          if (!preview.ok || stale) {
            setStatus("expired", "Your plan has changed since I suggested that, so I didn't apply it. Ask me again and I'll look at it fresh.");
            return;
          }
          set({ ...applyPlanAction(planOf(s), proposal.action) });
          setStatus("applied", preview.confirmation);
        },

        sendToCoach: async (key, text, opts) => {
          const trimmed = text.trim();
          if (!trimmed || get().pending[key]) return;
          set((s) => {
            const thread = s.threads[key] ?? { key, title: opts?.title ?? "", messages: [], chips: null, updatedAt: now() };
            // A new message replaces any failed reply waiting to be retried.
            const messages = thread.messages.filter((m) => !m.retry);
            return { threads: { ...s.threads, [key]: { ...thread, messages: [...messages, userMsg(trimmed)], chips: [], updatedAt: now() } } };
          });
          await requestCoach(key, trimmed, opts);
        },

        retryCoach: async (key) => {
          const thread = get().threads[key];
          if (!thread || get().pending[key]) return;
          const last = thread.messages[thread.messages.length - 1];
          if (!last?.retry) return;
          const userText = [...thread.messages].reverse().find((m) => m.role === "user")?.text;
          if (!userText) return;
          set((s) => ({ threads: { ...s.threads, [key]: { ...s.threads[key], messages: s.threads[key].messages.filter((m) => m.id !== last.id) } } }));
          await requestCoach(key, userText);
        },

        /* ---------------- ui ---------------- */

        setPanelOpen: (open) => set((s) => ({ ui: { ...s.ui, panelOpen: open } })),
        showToast: (text) => set({ toast: { id: uid(), text } }),
        dismissToast: () => set({ toast: null }),
      };
    },
    {
      name: STORE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      // Phase 1 stored the demo as everyone's starting state; start those users fresh.
      // Migrations run in sequence, so any older version reaches the current shape.
      migrate: (persisted, version) => {
        let st = { ...(persisted as Record<string, unknown>) } as Record<string, unknown> & { ui?: UiState };
        if (version < 2) return { ...freshUserData(), ui: st?.ui ?? { panelOpen: true } } as unknown as AppState;
        if (version < 3) {
          // Phase 3: weekly tasks are derived from the schedule; drop the stored list.
          const { weekTasks: _w, currentWeek: _c, ...rest } = st;
          void _w;
          void _c;
          st = { milestoneOrder: {}, milestoneProgress: {}, taskDone: {}, ...rest };
        }
        if (version < 4) {
          // Phase 4: project steps became saved work per step; add practice and evidence.
          const projects: Record<string, unknown> = {};
          for (const [id, p] of Object.entries((st.projects ?? {}) as Record<string, { status: string; startedAt?: string }>)) {
            if (!getProject(id)) continue;
            projects[id] = { projectId: id, status: p.status === "active" ? "active" : "recommended", startedAt: p.startedAt, steps: {} };
          }
          st = { practice: {}, evidence: [], ...st, projects };
        }
        // v5 (Phase 5A): AI reviews and AI evaluations are new optional fields; nothing to convert.
        // Transient AI state is never persisted.
        return st as unknown as AppState;
      },
      // Hydrate explicitly on the client (see StoreHydration) to avoid SSR mismatches.
      skipHydration: true,
      partialize: (s) => {
        const { pending: _p, onboardingPending: _o, toast: _t, aiPending: _ap, aiErrors: _ae, ...rest } = s;
        void _ap;
        void _ae;
        void _p;
        void _o;
        void _t;
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function")) as Partial<AppState>;
      },
    },
  ),
);
