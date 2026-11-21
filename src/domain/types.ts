/**
 * CareerAI domain model.
 * Content types (paths, roadmap templates, project briefs) live in `src/data` and are static.
 * User progress lives in the Zustand store and only ever references content by id.
 */

export type ISODate = string;

/* ---------- Profile ---------- */

export type SituationId = "new" | "stuck" | "explore" | "goal" | "switch" | "talk";

export type HoursPerWeek = 3 | 5 | 8;

/**
 * Everything here was provided by the user (in conversation or by editing the snapshot).
 * Coach inferences are never stored on the profile; they are derived for display and labelled as such.
 */
export interface Profile {
  /** Optional; onboarding doesn't ask. Can be added in the snapshot. */
  name: string;
  role: string;
  yearsExperience: string;
  industry: string;
  /** In the user's words, or the suggestion they chose */
  dayToDay: string;
  situation: SituationId | null;
  enjoys: string[];
  /** Frustrations / what's holding them back */
  blockers: string[];
  /** Aspirations */
  wants: string[];
  /** Directions or fields they said they're curious about (labels) */
  interests: string[];
  /** Career paths they named, mapped to path ids */
  targetPathIds: string[];
  learningStyle: string;
}

/**
 * Skills are never shown as verified unless backed by reviewed work.
 *  - reported:     the user told us ("You told me")
 *  - developing:   on the roadmap, not yet practised
 *  - practiced:    the user completed practice or a simulated project using it (evidence of learning)
 *  - demonstrated: backed by validated, reviewed work (reserved for Phase 5 review; never set automatically)
 */
export type SkillStatus = "reported" | "developing" | "practiced" | "demonstrated";

export interface EvidenceRef {
  kind: "project_step" | "practice_set" | "project" | "ai_review";
  refId: string;
  label: string;
  at: ISODate;
}

/* ---------- Practice & evaluation ---------- */

export type DataBlock =
  | { kind: "table"; title?: string; columns: string[]; rows: (string | number)[][]; note?: string }
  | { kind: "metrics"; title?: string; items: { label: string; value: string }[]; note?: string }
  | { kind: "notes"; title?: string; items: string[] };

/** A rubric criterion is met when an answer contains any of its signal phrases (word stems, case-insensitive). */
export interface RubricCriterion {
  id: string;
  label: string;
  signals: string[];
}

interface ExerciseBase {
  id: string;
  title: string;
  level: "Foundation" | "Core" | "Stretch";
  skill: string;
  /** Industry / product context, e.g. "Food delivery" */
  context: string;
  scenario: string;
  data?: DataBlock[];
  question: string;
  /** Progressive: each one gives a little more direction, never the answer */
  hints: string[];
  explanation: string;
  betterThinking: string;
  realWorld: string;
  nextStep: string;
}

export type Option = { id: string; text: string; feedback: string };

export type Exercise = ExerciseBase &
  (
    | { type: "single"; options: Option[]; correct: string; partial?: string[] }
    | { type: "multi"; options: Option[]; correct: string[] }
    | { type: "numeric"; unit?: string; answer: number; tolerance: number; mistakes?: { value: number; tolerance: number; message: string }[]; working: string }
    | { type: "text"; rubric: RubricCriterion[]; minWords: number; modelAnswer: string; placeholder?: string }
    | { type: "structured"; fields: { id: string; label: string; placeholder: string; rubric: RubricCriterion[] }[]; minWords: number; modelAnswer: Record<string, string> }
  );

export interface PracticeSet {
  id: string;
  pathId: string;
  title: string;
  skills: string[];
  context: string;
  description: string;
  minutes: number;
  objectives: string[];
  /** Milestones this set practises (their practice links open it) */
  milestoneIds: string[];
  /** Roadmap phases whose weekly practice task this set completes */
  phaseIds: string[];
  exercises: Exercise[];
}

export type AnswerValue =
  | { type: "single"; id: string }
  | { type: "multi"; ids: string[] }
  | { type: "numeric"; value: number }
  | { type: "text"; text: string }
  | { type: "structured"; fields: Record<string, string> };

export type Outcome = "strong" | "partial" | "needs_work" | "unclear";

/** Extra feedback only an AI reviewer gives (never shown as a number). */
export interface AiFeedback {
  whyItMatters: string;
  improvement: string;
  nextStep: string;
  /** A valid different reading of the problem, when the answer took one */
  alternativeView: string | null;
  criteria: { id: string; label: string; assessment: "met" | "partly" | "missing"; note: string }[];
}

export interface Evaluation {
  outcome: Outcome;
  /** 0..1 */
  score: number;
  headline: string;
  didWell: string[];
  missed: string[];
  /** Rubric criteria and whether the answer showed them */
  criteria?: { id: string; label: string; met: boolean }[];
  /**
   * "answer_key" for choice/numeric; "rubric" for the rule-based written check (demo mode);
   * "ai" when an AI reviewer assessed a written answer.
   */
  method: "answer_key" | "rubric" | "ai";
  /** Honest note when the automated check may be unreliable */
  limitation?: string;
  /** Only for method "ai" */
  ai?: AiFeedback;
}

export interface Attempt {
  at: ISODate;
  answer: AnswerValue;
  evaluation: Evaluation;
  hintsUsed: number;
}

export interface ExerciseProgress {
  attempts: Attempt[];
  hintsUsed: number;
  /** Rubric criteria the user confirmed in self-review (for answers the check can't assess reliably) */
  selfReviewed?: string[];
}

export interface PracticeProgress {
  startedAt: ISODate;
  currentIndex: number;
  exercises: Record<string, ExerciseProgress>;
  completedAt?: ISODate;
}

export interface Skill {
  id: string;
  name: string;
  status: SkillStatus;
  /** Human-readable source, e.g. "You told me", "Phase 1 · Weeks 1–2" */
  note: string;
  evidence: EvidenceRef[];
}

/* ---------- Onboarding ---------- */

export type SlotId =
  | "role"
  | "experience"
  | "industry"
  | "dayToDay"
  | "skills"
  | "enjoys"
  | "frustrations"
  | "aspirations"
  | "directions"
  | "learningStyle"
  | "hours";

/** A structured change to the profile produced by one answer. */
export interface ProfilePatch {
  role?: string;
  yearsExperience?: string;
  industry?: string;
  dayToDay?: string;
  skills?: string[];
  enjoys?: string[];
  blockers?: string[];
  wants?: string[];
  interests?: string[];
  targetPathIds?: string[];
  learningStyle?: string;
  hours?: HoursPerWeek;
}

export interface OnboardingAnswer {
  id: string;
  slot: SlotId;
  /** What the user said (or the chip they tapped) */
  text: string;
  patch: ProfilePatch;
  /** Short labels for the "Your profile so far" strip */
  facts: string[];
  skipped: boolean;
  /** Index in OnboardingState.messages where the user's message sits (for undo) */
  messageIndex: number;
  /** Carried over from an earlier conversation (situation changed); not undoable */
  carried?: boolean;
  /** Reply options shown when this question was asked (restored by "Change my answer") */
  chips?: string[];
}

export interface OnboardingState {
  status: "not_started" | "in_progress" | "done";
  situation: SituationId | null;
  messages: CoachMessage[];
  answers: OnboardingAnswer[];
  /** The question the coach is currently waiting on */
  currentSlot: SlotId | null;
  chips: string[];
  /** Slots the coach has already asked to clarify once */
  clarified: SlotId[];
  /** Profile, skills and pace before this conversation's answers (undo rebuilds from here) */
  base: { profile: Profile; skills: string[]; hours: HoursPerWeek; hoursConfirmed: boolean } | null;
}

/* ---------- Career paths ---------- */

/** AI ranking and wording for the Explore cards, for one set of inputs (see pathsKey). */
export interface PathInsights {
  key: string;
  paths: { id: string; fitTag: string; whyFit: string }[];
}

export interface SkillRequirement {
  name: string;
  /** Lower-case substrings that mean the user already has this skill */
  aliases: string[];
  /** Estimated learning hours if missing */
  hours: number;
}

export interface RoadmapPhaseTemplate {
  id: string;
  phaseLabel: string;
  title: string;
  shortTitle: string;
  skills: SkillRequirement[];
  why: string;
  objective: string;
  resource: string;
  alt: string;
  practice: string;
  projectUse: string;
  doneWhen: string;
  milestones: { id: string; title: string; hours: number; href?: string; skippable?: boolean }[];
  /** True for an optional prerequisite phase the user may skip if they already have the skill */
  skippable?: boolean;
}

export interface CareerPath {
  id: string;
  name: string;
  summary: string;
  responsibilities: string[];
  /** What the work looks like in reality */
  reality: string;
  coreQuestion: string;
  mainTools: string;
  growthPath: string;
  /** 1 easier · 2 moderate · 3 stretch, before personal adjustment */
  baseDifficulty: 1 | 2 | 3;
  /** Needed before the core phases; adds a foundations phase if missing */
  foundations: { phase: RoadmapPhaseTemplate; skill: SkillRequirement } | null;
  phases: RoadmapPhaseTemplate[];
  /** Existing skills that transfer well */
  transferable: { name: string; aliases: string[] }[];
  affinity: {
    roleKeywords: string[];
    interestKeywords: string[];
    enjoyKeywords: string[];
    wantKeywords: string[];
  };
  exampleWork: string;
  testDrive: { title: string; description: string; duration: string; practiceSetId: string };
  projectId: string;
}

/* ---------- Roadmap (generated, stored) ---------- */

export interface RoadmapPhase extends RoadmapPhaseTemplate {
  /** Estimated hours after accounting for skills the user already has */
  hours: number;
}

export interface Roadmap {
  goalPathId: string;
  createdAt: ISODate;
  /** False until the user has seen the generation animation */
  revealed: boolean;
  /** True when a foundations phase was added because a prerequisite was missing */
  addedFoundations: boolean;
  phases: RoadmapPhase[];
}

export type MilestoneStatus = "done" | "in_progress" | "up_next" | "skipped";

/** Per-milestone learning progress (ticked completion checks, resources marked done). */
export interface MilestoneProgress {
  criteria: boolean[];
  resources: string[];
}

/** Authored learning content for a milestone (mock data in src/data/milestones). */
export interface MilestoneContent {
  id: string;
  /** One line: what this milestone is about */
  summary: string;
  /** Why it matters for the user's goal (path-level framing) */
  whyItMatters: string;
  objectives: string[];
  concepts: { name: string; explanation: string; example: string; illustration?: "funnel" | "cohort" | "metricTree" | "join" }[];
  resources: {
    id: string;
    title: string;
    type: "Guide" | "Course" | "Video" | "Book" | "Interactive" | "Coach session";
    source: string;
    description: string;
    minutes: number;
  }[];
  practice: { title: string; description: string; minutes: number; practiceSetId?: string };
  /** "You're done when you can…" — ticked by the user, never automatically */
  criteria: string[];
  /** Coach answers for the contextual suggestions */
  coach: { simpler: string; example: string; career: string };
  skills: string[];
}

/** A weekly task, derived from the roadmap schedule (never stored as a separate list). */
export interface WeekTask {
  id: string;
  kind: "learn" | "practice" | "project";
  title: string;
  description: string;
  estimate: string;
  status: "not_started" | "in_progress" | "done";
  /** Learn tasks are completed by completing their milestone */
  milestoneId?: string;
  href: string;
  actionLabel: string;
  /** False when the task follows real work (a milestone, practice set or project steps) */
  toggleable: boolean;
}

export interface Goal {
  pathId: string;
  chosenAt: ISODate;
}

/* ---------- Projects ---------- */

export type ProjectStatus = "recommended" | "queued" | "active" | "done";

export interface ProjectPrompt {
  id: string;
  label: string;
  kind: "text" | "number" | "choice";
  placeholder?: string;
  options?: string[];
  /** For number prompts: the value that's right (within tolerance) */
  expected?: { value: number; tolerance: number; unit?: string };
  /** For choice prompts: the best option */
  best?: string;
  rubric?: RubricCriterion[];
  minWords?: number;
}

export interface ProjectStepDef {
  id: string;
  title: string;
  objective: string;
  instructions: string[];
  /** Ids of the project's data blocks relevant to this step */
  dataIds?: string[];
  prompts: ProjectPrompt[];
  deliverable: string;
  guidance: string[];
  criteria: string[];
  hints: string[];
  /** Steps whose work this one genuinely needs */
  requires?: string[];
  minutes: number;
  coach: { simpler: string; example: string; question: string };
  /** Milestone checks this step explicitly evidences when completed */
  ticks?: { milestoneId: string; criterionIndex: number }[];
}

/** How a project is reviewed: its own dimensions, and what each skill needs to count as demonstrated. */
export interface ProjectReviewRubric {
  dimensions: { id: string; label: string; lookFor: string }[];
  /** A skill can be "demonstrated" only if every required dimension is rated strong, with verified evidence */
  skills: { skill: string; requires: string[] }[];
}

export interface ProjectContent {
  id: string;
  title: string;
  pathIds: string[];
  shortBrief: string;
  scenario: string;
  businessContext: string;
  objective: string;
  expectedOutcome: string;
  skills: string[];
  duration: string;
  level: "Foundation" | "Core" | "Stretch";
  data: (DataBlock & { id: string })[];
  steps: ProjectStepDef[];
  completionCriteria: string[];
  /** Project-specific review rubric. When absent, one is derived from the completion criteria. */
  review?: ProjectReviewRubric;
}

export type StepState = "locked" | "not_started" | "draft" | "complete";

export interface StepProgress {
  answers: Record<string, string>;
  savedAt?: ISODate;
  completedAt?: ISODate;
  review?: Evaluation;
  hintsUsed: number;
}

export interface ProjectProgress {
  projectId: string;
  status: ProjectStatus;
  startedAt?: ISODate;
  finishedAt?: ISODate;
  /** Saved work per step id — the single source of truth for project progress */
  steps: Record<string, StepProgress>;
  submission?: { submittedAt: ISODate; review: Evaluation };
  /** The latest whole-project review (AI, or scripted in demo mode) */
  aiReview?: ProjectReview;
}

export type ReviewRating = "strong" | "adequate" | "weak" | "not_shown";

export interface ReviewDimension {
  id: string;
  label: string;
  rating: ReviewRating;
  comment: string;
  /** A short quote from the user's own work supporting the rating ("" when none) */
  evidence: string;
  /** True only when the quote was found verbatim in the submitted work */
  evidenceVerified: boolean;
  stepId: string | null;
}

/**
 * How far the evidence for a skill goes, from this project alone:
 *  practiced          — the project used it
 *  evidence_submitted — submitted work touches it, but the review didn't find it supported
 *  ai_reviewed        — the AI found it supported by quoted work, but not every required dimension was strong
 *  demonstrated       — every required dimension strong, with verified quotes, on submitted work
 */
export type SkillEvidenceLevel = "practiced" | "evidence_submitted" | "ai_reviewed" | "demonstrated";

export interface SkillAssessment {
  skill: string;
  level: SkillEvidenceLevel;
  explanation: string;
  evidence: string;
  evidenceVerified: boolean;
  /** Labels of the dimensions this skill needs for "demonstrated" */
  requires: string[];
  /** Required dimensions that weren't strong (or had no verified evidence) */
  unmet: string[];
}

export interface ProjectReview {
  id: string;
  reviewedAt: ISODate;
  mode: "ai" | "scripted";
  model: string | null;
  /** Fingerprint of the work reviewed; a different hash means the work changed since */
  workHash: string;
  submitted: boolean;
  headline: string;
  summary: string;
  didWell: { point: string; stepId: string | null }[];
  improve: { point: string; stepId: string | null }[];
  reasoning: { strengths: string; weaknesses: string };
  recommendations: string[];
  whyItMatters: string;
  nextSteps: string[];
  dimensions: ReviewDimension[];
  skills: SkillAssessment[];
  confidence: "high" | "medium" | "low";
  limitation: string;
}

/** A record of completed practice or a submitted simulated project (evidence of practice, not verified experience). */
export interface EvidenceRecord {
  id: string;
  kind: "practice_set" | "project";
  refId: string;
  title: string;
  skills: string[];
  /** e.g. "12 of 12 exercises" or "6 of 6 steps" */
  detail: string;
  review: string[];
  submittedWork?: { label: string; text: string }[];
  completedAt: ISODate;
  simulated: true;
  /** Set when the project's work was AI-reviewed */
  aiReview?: { reviewedAt: ISODate; headline: string; demonstrated: string[]; aiReviewed: string[] };
}

/* ---------- Coach ---------- */

export type CoachContextKey =
  | "home"
  | "snapshot"
  | "goal"
  | "roadmap"
  | `path:${string}`
  | `more:${string}`
  | `milestone:${string}`
  | `project:${string}:${number}`;

/** UI-only side effects of a reply (never change the plan). */
export type CoachEffect = { type: "openPanel"; view: PanelView };

/**
 * A structured change to the plan. The coach can only *propose* these (like an LLM tool call);
 * the user confirms before the store applies them.
 */
export type PlanAction =
  | { type: "setHours"; hours: HoursPerWeek }
  | { type: "skipPhase"; phaseId: string }
  | { type: "skipMilestone"; milestoneId: string }
  | { type: "moveMilestoneFirst"; milestoneId: string };

export interface PlanChange {
  label: string;
  before: string;
  after: string;
}

export interface ActionProposal {
  id: string;
  action: PlanAction;
  title: string;
  /** What changes and what stays safe, in plain words */
  summary: string;
  changes: PlanChange[];
  status: "pending" | "applied" | "cancelled" | "expired";
  /** Fingerprint of the plan the proposal was made against; a different plan makes it stale */
  basis?: string;
}

export interface ActionCard {
  kicker: string;
  title: string;
  meta: string;
  cta: string;
  href?: string;
  effect?: CoachEffect;
}

export interface CoachMessage {
  id: string;
  role: "coach" | "user";
  text: string;
  action?: ActionCard;
  /** A proposed plan change awaiting (or past) the user's decision */
  proposal?: ActionProposal;
  /** A failed reply the user can retry */
  retry?: boolean;
  at: ISODate;
}

export interface CoachThread {
  key: CoachContextKey;
  title: string;
  messages: CoachMessage[];
  /** Suggested replies offered after the latest coach turn; null = use context defaults */
  chips: string[] | null;
  updatedAt: ISODate;
}

/* ---------- Journey ---------- */

export interface JourneyEvent {
  id: string;
  text: string;
  at: ISODate;
}

/* ---------- UI ---------- */

export type PanelView = "coach" | "plan" | "projects" | "career";
