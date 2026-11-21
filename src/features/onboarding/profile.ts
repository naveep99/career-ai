import type { HoursPerWeek, OnboardingAnswer, Profile, ProfilePatch, Skill } from "@/domain/types";

export function emptyProfile(): Profile {
  return {
    name: "",
    role: "",
    yearsExperience: "",
    industry: "",
    dayToDay: "",
    situation: null,
    enjoys: [],
    blockers: [],
    wants: [],
    interests: [],
    targetPathIds: [],
    learningStyle: "",
  };
}

const uniq = (xs: string[]) => Array.from(new Set(xs.filter(Boolean)));

export function applyPatch(p: Profile, patch: ProfilePatch): Profile {
  return {
    ...p,
    role: patch.role ?? p.role,
    yearsExperience: patch.yearsExperience ?? p.yearsExperience,
    industry: patch.industry ?? p.industry,
    dayToDay: patch.dayToDay ?? p.dayToDay,
    learningStyle: patch.learningStyle ?? p.learningStyle,
    enjoys: uniq([...p.enjoys, ...(patch.enjoys ?? [])]),
    blockers: uniq([...p.blockers, ...(patch.blockers ?? [])]),
    wants: uniq([...p.wants, ...(patch.wants ?? [])]),
    interests: uniq([...p.interests, ...(patch.interests ?? [])]).filter(
      (x, _, all) => x !== "Open to ideas" || all.length === 1,
    ),
    targetPathIds: uniq([...p.targetPathIds, ...(patch.targetPathIds ?? [])]),
  };
}

/** The profile, reported skills and pace implied by the onboarding answers (in order). */
export function deriveFromAnswers(base: Profile, answers: OnboardingAnswer[]) {
  let profile = base;
  const skills: string[] = [];
  let hours: HoursPerWeek | undefined;
  for (const a of answers) {
    if (a.skipped) continue;
    profile = applyPatch(profile, a.patch);
    a.patch.skills?.forEach((s) => !skills.includes(s) && skills.push(s));
    if (a.patch.hours) hours = a.patch.hours;
  }
  return { profile, skills, hours };
}

export const skillId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function reportedSkill(name: string): Skill {
  return { id: skillId(name), name, status: "reported", note: "You told me", evidence: [] };
}

/** Replace the reported skills, keep developing/demonstrated ones (and never downgrade them). */
export function mergeReportedSkills(existing: Skill[], reported: string[]): Skill[] {
  const kept = existing.filter((s) => s.status !== "reported");
  const keptIds = new Set(kept.map((s) => s.id));
  return [...reported.filter((n) => !keptIds.has(skillId(n))).map(reportedSkill), ...kept];
}

/** Does the user have a skill matching any alias? Only reported/demonstrated skills count. */
export function hasSkill(skills: Skill[], aliases: string[]): Skill | undefined {
  return skills.find(
    (s) => s.status !== "developing" && aliases.some((a) => s.name.toLowerCase().includes(a)),
  );
}

export function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}
