import type {
  CoachThread,
  Goal,
  HoursPerWeek,
  JourneyEvent,
  EvidenceRecord,
  MilestoneProgress,
  MilestoneStatus,
  PracticeProgress,
  OnboardingState,
  PathInsights,
  Profile,
  ProjectProgress,
  Roadmap,
  Skill,
} from "@/domain/types";
import { getPath } from "./paths";
import { uid } from "@/lib/id";
import { emptyProfile, reportedSkill } from "@/features/onboarding/profile";
import { generateRoadmap } from "@/features/roadmap/generate";
import { nextAction } from "@/domain/selectors";

/** Persisted user state. Everything shared across screens lives here. */
export interface UserData {
  profile: Profile;
  onboarding: OnboardingState;
  /** Path chosen on the path detail screen, awaiting goal confirmation */
  selectedPathId: string | null;
  goal: Goal | null;
  roadmap: Roadmap | null;
  hoursPerWeek: HoursPerWeek;
  /** Set once the user has stated their available time (onboarding or roadmap) */
  hoursConfirmed: boolean;
  milestoneStatus: Record<string, MilestoneStatus>;
  /** Per-phase milestone order chosen by the user (via the coach) */
  milestoneOrder: Record<string, string[]>;
  /** Ticked completion checks and resources per milestone */
  milestoneProgress: Record<string, MilestoneProgress>;
  /** Completion of practice/project weekly tasks (learn tasks follow their milestone) */
  taskDone: Record<string, boolean>;
  /** Practice progress per set (attempts, hints, outcomes) */
  practice: Record<string, PracticeProgress>;
  /** Completed practice sets and submitted simulated projects */
  evidence: EvidenceRecord[];
  projects: Record<string, ProjectProgress>;
  skills: Skill[];
  threads: Record<string, CoachThread>;
  journey: JourneyEvent[];
  /** AI insights for the Explore cards (cached per profile/skills/hours) */
  pathInsights: PathInsights | null;
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export function emptyOnboarding(): OnboardingState {
  return { status: "not_started", situation: null, messages: [], answers: [], currentSlot: null, chips: [], clarified: [], base: null };
}

/** A brand-new user: nothing known, nothing inherited from the demo. */
export function freshUserData(): UserData {
  return {
    profile: emptyProfile(),
    onboarding: emptyOnboarding(),
    selectedPathId: null,
    goal: null,
    roadmap: null,
    hoursPerWeek: 5,
    hoursConfirmed: false,
    milestoneStatus: {},
    milestoneOrder: {},
    milestoneProgress: {},
    taskDone: {},
    practice: {},
    evidence: [],
    projects: {},
    skills: [],
    threads: {},
    journey: [],
    pathInsights: null,
  };
}

/** A short past conversation; messages alternate starting with `first`. */
function pastThread(
  key: CoachThread["key"],
  title: string,
  ageDays: number,
  texts: string[],
  first: "coach" | "user" = "coach",
): CoachThread {
  const at = daysAgo(ageDays);
  const other = first === "coach" ? "user" : "coach";
  return {
    key,
    title,
    updatedAt: at,
    chips: null,
    messages: texts.map((text, i) => ({ id: uid(), role: i % 2 === 0 ? first : other, text, at })),
  };
}

/**
 * Demo state — Aarushi in week 2 of 8, mid-way through step 4 of her funnel project.
 * Loaded only explicitly (/dev/demo). Progress values are chosen so every screen derives
 * the same numbers (see docs/PHASE-0-PLAN.md §9.2).
 */
export function demoUserData(): UserData {
  const now = new Date().toISOString();
  const profile: Profile = {
    name: "Aarushi",
    role: "Data Analyst",
    yearsExperience: "2 years",
    industry: "",
    dayToDay: "Weekly reporting, data cleaning and operational data requests",
    situation: "stuck",
    enjoys: ["Why users behave the way they do"],
    blockers: [
      "Limited exposure to deeper analytical work",
      "Few chances to develop new skills",
      "Unsure about the next direction",
    ],
    wants: ["Better growth", "Higher earning potential", "More meaningful analytical work", "A clear path to a better role"],
    interests: ["Product analytics", "Consumer apps", "Less manual reporting"],
    targetPathIds: ["product-analyst"],
    learningStyle: "By doing projects",
  };

  const reported = ["Excel", "SQL fundamentals", "Reporting", "Data cleaning", "Operational analytics"].map(reportedSkill);
  const path = getPath("product-analyst")!;
  const roadmap: Roadmap = { ...generateRoadmap(path, reported, profile.learningStyle), revealed: true, createdAt: daysAgo(14) };

  const milestoneStatus: Record<string, MilestoneStatus> = {};
  roadmap.phases.forEach((p) => p.milestones.forEach((m) => (milestoneStatus[m.id] = "up_next")));
  milestoneStatus["pa-metrics-for"] = "done";
  milestoneStatus["pa-activation"] = "done";
  milestoneStatus["pa-fundamentals"] = "in_progress";

  const skills: Skill[] = [
    ...reported,
    { id: "product-metrics", name: "Product metrics", status: "developing", note: "Week 2 · Practising", evidence: [] },
    { id: "advanced-sql", name: "Advanced SQL", status: "developing", note: "Starts week 3", evidence: [] },
    { id: "cohort-analysis", name: "Cohort analysis", status: "developing", note: "Starts week 3", evidence: [] },
  ];

  const milestoneProgress: Record<string, MilestoneProgress> = {
    // Prototype 11: two of the four "done when" checks ticked.
    "pa-metrics-for": { criteria: [true, true, true], resources: ["ns-ch1"] },
    "pa-activation": { criteria: [true, true, true], resources: ["ns-activation"] },
    "pa-fundamentals": { criteria: [true, true, false, false], resources: [] },
  };
  const taskDone = {};
  const goal = { pathId: "product-analyst", chosenAt: daysAgo(14) };
  // Funnel project: steps 1–2 done (so phase 1's project task is done), step 3 in draft.
  const projects: UserData["projects"] = {
    "onboarding-funnel": {
      projectId: "onboarding-funnel",
      status: "active",
      startedAt: daysAgo(6),
      steps: {
        problem: {
          hintsUsed: 0,
          savedAt: daysAgo(5),
          completedAt: daysAgo(5),
          answers: {
            metric: "Completed orders",
            statement: "Completed orders fell about 13% from week 5, from roughly 15,400 to 13,300 a week, even though app sessions went up.",
            success: "Back to at least 15,000 completed orders a week, the level before week 5, and staying there.",
            missing: "Where in the funnel people drop off, whether it's one device or user group, and what changed in week 5, like releases or campaigns.",
          },
        },
        explore: {
          hintsUsed: 1,
          savedAt: daysAgo(2),
          completedAt: daysAgo(2),
          answers: {
            overallA: "15.4",
            overallB: "12.7",
            payA: "80",
            payB: "66",
            pattern: "Sessions rose 5% but orders fell. Almost every stage rate is the same in both periods except checkout to payment, which dropped from 80% to 66%.",
          },
        },
        dropoff: {
          hintsUsed: 0,
          savedAt: daysAgo(1),
          answers: { step: "Checkout initiated → Payment completed" },
        },
      },
    },
  };
  // The coach's suggestion comes from the same selector Coach Home uses.
  const next = nextAction({ roadmap, hoursPerWeek: 5, milestoneStatus, milestoneOrder: {}, milestoneProgress, taskDone, goal, practice: {}, projects });

  return {
    profile,
    onboarding: { ...emptyOnboarding(), status: "done", situation: "stuck" },
    selectedPathId: "product-analyst",
    goal,
    roadmap,
    hoursPerWeek: 5,
    hoursConfirmed: true,
    milestoneStatus,
    milestoneOrder: {},
    milestoneProgress,
    taskDone,
    practice: {},
    evidence: [],
    projects,
    skills,
    threads: {
      // Earlier contextual conversations (Q&A copy from prototype screens 04, 06 and 14).
      snapshot: pastThread("snapshot", "Feeling stuck in reporting", 20, [
        "Happy to talk this through. Did anything in the snapshot feel off, or is there a part you'd like to dig into?",
        "Is it bad that I feel behind?",
        "No. Two years in, most people are still working out what they're good at. You're not behind; you're noticing earlier than most that you want more. That's useful.",
      ]),
      "path:product-analyst": pastThread("path:product-analyst", "Product vs Business Analyst", 15, [
        "Ask me anything about the Product Analyst path. I know your background, so I can be specific.",
        "What if I don't enjoy it?",
        "That's exactly why there's a taster exercise. Try the funnel exercise first. If investigating user behaviour feels like a chore, we'll look at Business Analyst instead. Nothing is wasted.",
      ]),
      "project:onboarding-funnel:2": pastThread(
        "project:onboarding-funnel:2",
        "Funnel project, step 3",
        1,
        [
          "Why isn't menu → item added the answer? It loses the most people.",
          "It does lose the most, about 115,000 people each period, but its rate is 50% in both. Which step's rate actually changed?",
        ],
        "user",
      ),
      home: {
        key: "home",
        title: "Coach",
        updatedAt: now,
        chips: null,
        messages: [
          {
            id: uid(),
            role: "coach",
            at: now,
            text: "Hey! How's your learning going this week? Last time, we were working on product metrics. Did you get a chance to practise?",
          },
          {
            id: uid(),
            role: "coach",
            at: now,
            text: "If you only have 25 minutes today, this is what I'd do:",
            action: next
              ? { kicker: "Your next step", title: next.title, meta: next.detail.split(" · ")[0], cta: next.actionLabel, href: next.href }
              : undefined,
          },
        ],
      },
    },
    journey: [
      { id: uid(), text: "Started working with your coach", at: daysAgo(21) },
      { id: uid(), text: "Chose Product Analyst as your goal", at: daysAgo(14) },
    ],
    pathInsights: null,
  };
}
