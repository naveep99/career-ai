/**
 * Zod schemas: what the browser may send, and what the model must return.
 * Model schemas avoid unsupported keywords (Structured Outputs strict mode): every field required,
 * optional values are nullable. Length limits are enforced after parsing, in code.
 */
import { z } from "zod";

/* ---------- Model outputs ---------- */

export const CoachTurnSchema = z.object({
  messages: z.array(z.string()),
  followUps: z.array(z.string()),
  suggestion: z.object({
    kind: z.enum(["none", "practice_set", "project", "milestone"]),
    id: z.string().nullable(),
  }),
  planChange: z.object({
    type: z.enum(["none", "setHours", "skipPhase", "skipMilestone", "moveMilestoneFirst"]),
    hours: z.number().nullable(),
    targetId: z.string().nullable(),
  }),
});
export type CoachTurn = z.infer<typeof CoachTurnSchema>;

export const PracticeEvalSchema = z.object({
  assessable: z.boolean(),
  uncertaintyReason: z.string().nullable(),
  outcome: z.enum(["strong", "partial", "needs_work"]),
  headline: z.string(),
  didWell: z.array(z.string()),
  missed: z.array(z.string()),
  criteria: z.array(z.object({ id: z.string(), assessment: z.enum(["met", "partly", "missing"]), note: z.string() })),
  whyItMatters: z.string(),
  improvement: z.string(),
  nextStep: z.string(),
  alternativeView: z.string().nullable(),
});
export type PracticeEvalOutput = z.infer<typeof PracticeEvalSchema>;

export const ProjectReviewSchema = z.object({
  headline: z.string(),
  summary: z.string(),
  dimensions: z.array(
    z.object({
      id: z.string(),
      rating: z.enum(["strong", "adequate", "weak", "not_shown"]),
      evidence: z.string(),
      stepId: z.string().nullable(),
      comment: z.string(),
    }),
  ),
  didWell: z.array(z.object({ point: z.string(), stepId: z.string().nullable() })),
  improve: z.array(z.object({ point: z.string(), stepId: z.string().nullable() })),
  reasoning: z.object({ strengths: z.string(), weaknesses: z.string() }),
  recommendations: z.array(z.string()),
  whyItMatters: z.string(),
  skills: z.array(z.object({ skill: z.string(), supported: z.boolean(), evidence: z.string(), explanation: z.string() })),
  nextSteps: z.array(z.string()),
  confidence: z.enum(["high", "medium", "low"]),
});
export type ProjectReviewOutput = z.infer<typeof ProjectReviewSchema>;

/* ---------- Browser requests (loose on nested app state, strict on what we act on) ---------- */

const str = (max: number) => z.string().max(max);
const MilestoneStatus = z.enum(["done", "in_progress", "up_next", "skipped"]);

const SkillIn = z.looseObject({
  id: str(120),
  name: str(120),
  status: z.enum(["reported", "developing", "practiced", "demonstrated"]),
  note: str(300).optional().default(""),
  evidence: z.array(z.unknown()).max(200).optional().default([]),
});

const ProfileIn = z.looseObject({
  name: str(80),
  role: str(200),
  yearsExperience: str(80),
  industry: str(200),
  dayToDay: str(1000),
  situation: z.enum(["new", "stuck", "explore", "goal", "switch", "talk"]).nullable(),
  enjoys: z.array(str(200)).max(30),
  blockers: z.array(str(200)).max(30),
  wants: z.array(str(200)).max(30),
  interests: z.array(str(200)).max(30),
  targetPathIds: z.array(str(80)).max(20),
  learningStyle: str(200),
});

export const PlanIn = z.looseObject({
  roadmap: z.looseObject({ goalPathId: str(80), createdAt: str(40), phases: z.array(z.looseObject({ id: str(80), milestones: z.array(z.looseObject({ id: str(80) })) })).max(20) }).nullable(),
  hoursPerWeek: z.union([z.literal(3), z.literal(5), z.literal(8)]),
  milestoneStatus: z.record(z.string(), MilestoneStatus),
  milestoneOrder: z.record(z.string(), z.array(str(80))),
  milestoneProgress: z.record(z.string(), z.looseObject({ criteria: z.array(z.boolean()), resources: z.array(z.string()) })),
  taskDone: z.record(z.string(), z.unknown()).optional().default({}),
  goal: z.looseObject({ pathId: str(80), chosenAt: str(40) }).nullable(),
  skills: z.array(SkillIn).max(200),
  practice: z.record(z.string(), z.unknown()),
  projects: z.record(z.string(), z.looseObject({ projectId: str(80), status: z.enum(["recommended", "queued", "active", "done"]), steps: z.record(z.string(), z.unknown()) })),
});

export const HistoryIn = z.array(z.object({ role: z.enum(["user", "coach"]), text: str(4000) })).max(200);

export const CoachRequestIn = z.object({
  context: str(200).regex(/^(home|snapshot|goal|roadmap|path:[\w-]+|more:[\w-]+|milestone:[\w-]+|project:[\w-]+:\d+)$/),
  text: z.string().min(1).max(2000),
  history: HistoryIn,
  basis: str(40),
  user: z.object({
    profile: ProfileIn,
    skills: z.array(SkillIn).max(200),
    goalPathId: str(80).nullable(),
    selectedPathId: str(80).nullable(),
    hours: z.union([z.literal(3), z.literal(5), z.literal(8)]),
    roadmapWeeks: z.number().int().min(0).max(1000),
    plan: PlanIn,
  }),
});

const AnswerIn = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: str(6000) }),
  z.object({ type: z.literal("structured"), fields: z.record(z.string(), str(3000)) }),
]);

export const EvaluateRequestIn = z.object({
  setId: str(80),
  exerciseId: str(80),
  answer: AnswerIn,
  hintsUsed: z.number().int().min(0).max(20),
  previous: z.object({ outcome: z.enum(["strong", "partial", "needs_work", "unclear"]), missed: z.array(str(300)).max(10) }).nullable(),
  learner: z.object({ role: str(200), goal: str(120).nullable() }),
});

export const ReviewRequestIn = z.object({
  projectId: str(80),
  work: z.record(z.string(), z.record(z.string(), str(6000))),
  completedStepIds: z.array(str(80)).max(50),
  submitted: z.boolean(),
  learner: z.object({ role: str(200), goal: str(120).nullable() }),
});

/* ---------- Onboarding (AI-led "getting to know you" chat) ---------- */

export const SLOT_IDS = ["role", "experience", "industry", "dayToDay", "skills", "enjoys", "frustrations", "aspirations", "directions", "learningStyle", "hours"] as const;
const SlotEnum = z.enum(SLOT_IDS);
const SituationEnum = z.enum(["new", "stuck", "explore", "goal", "switch", "talk"]);

/**
 * One onboarding turn from the model. It mirrors what the chat screen already shows:
 * 1–2 short coach bubbles, the next question's slot, and 2–4 tappable reply options.
 * `patch` is what the user's message told us, in the profile's own fields (null/[] = nothing).
 */
export const OnboardingTurnSchema = z.object({
  kind: z.enum(["answer", "unclear", "question"]),
  messages: z.array(z.string()),
  patch: z.object({
    role: z.string().nullable(),
    yearsExperience: z.string().nullable(),
    industry: z.string().nullable(),
    dayToDay: z.string().nullable(),
    skills: z.array(z.string()),
    enjoys: z.array(z.string()),
    blockers: z.array(z.string()),
    wants: z.array(z.string()),
    interests: z.array(z.string()),
    targetPathIds: z.array(z.string()),
    learningStyle: z.string().nullable(),
    hours: z.number().nullable(),
  }),
  nextSlot: SlotEnum.nullable(),
  options: z.array(z.string()),
});
export type OnboardingTurnOutput = z.infer<typeof OnboardingTurnSchema>;

export const OnboardingRequestIn = z.object({
  situation: SituationEnum,
  input: z.object({ kind: z.enum(["start", "answer", "skip", "finish"]), text: z.string().max(2000).optional() }),
  currentSlot: SlotEnum.nullable(),
  clarified: z.array(SlotEnum).max(20),
  answers: z.array(z.object({ slot: SlotEnum, text: str(2000), skipped: z.boolean(), carried: z.boolean().optional() })).max(60),
  profile: ProfileIn,
  /** Names of skills the user has reported so far */
  skills: z.array(str(120)).max(100),
  history: HistoryIn,
});

/* ---------- Career path insights (Explore screen) ---------- */

export const FIT_TAGS = ["Strongest fit", "You asked about this", "Closest to now", "Longer stretch", "Worth a look"] as const;

/** The model ranks the paths (array order) and writes each card's tag and "Why it may fit" line. */
export const PathInsightsSchema = z.object({
  paths: z.array(z.object({ id: z.string(), fitTag: z.enum(FIT_TAGS), whyFit: z.string() })),
});
export type PathInsightsOutput = z.infer<typeof PathInsightsSchema>;

export const PathsRequestIn = z.object({
  profile: ProfileIn,
  skills: z.array(SkillIn).max(200),
  hours: z.union([z.literal(3), z.literal(5), z.literal(8)]),
});
