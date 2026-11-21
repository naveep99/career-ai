/**
 * Personalises career paths from the user's profile. Every "why" sentence is built only
 * from things the user told us; with little information it says so instead of guessing.
 * Time and difficulty are estimates and are labelled as such in the UI.
 */
import type { CareerPath, HoursPerWeek, Profile, Skill } from "@/domain/types";
import type { Tone } from "@/components/ui/Badges";
import { CAREER_PATHS } from "@/data/paths";
import { hasSkill } from "@/features/onboarding/profile";
import { durationLabel, generateRoadmap, roadmapWeeks } from "@/features/roadmap/generate";
import { shortHash } from "@/features/plan/actions";

export interface PersonalPath {
  path: CareerPath;
  score: number;
  fitTag: string;
  tagTone: Tone;
  /** The user said they're interested in this path */
  stated: boolean;
  /** Transferable skills the user has reported */
  have: string[];
  /** Skills to develop (prerequisite first if missing) */
  develop: string[];
  missingFoundation: boolean;
  difficulty: 1 | 2 | 3;
  difficultyLabel: "Easier" | "Moderate" | "Stretch";
  weeks: number;
  /** "about 8 weeks at 5 hrs a week" */
  timeLabel: string;
  whyFit: string;
}

const lc = (s: string) => s.toLowerCase();
const listJoin = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const article = (w: string) => (/^[aeiou]/i.test(w) ? "an" : "a");
const matches = (text: string, keys: string[]) => keys.some((k) => lc(` ${text} `).includes(k));

function basics(path: CareerPath, profile: Profile, skills: Skill[], hours: HoursPerWeek) {
  const have = path.transferable.filter((t) => hasSkill(skills, t.aliases)).map((t) => t.name);
  const missingFoundation = !!path.foundations && !hasSkill(skills, path.foundations.skill.aliases);
  const develop = [
    ...(missingFoundation && path.foundations ? [path.foundations.skill.name] : []),
    ...path.phases.flatMap((p) => p.skills.filter((s) => !hasSkill(skills, s.aliases)).map((s) => s.name)),
  ];
  const raw = path.baseDifficulty + (missingFoundation ? 1 : 0) - (have.length >= 3 ? 1 : 0);
  const difficulty = Math.min(3, Math.max(1, raw)) as 1 | 2 | 3;
  const weeks = roadmapWeeks(generateRoadmap(path, skills, profile.learningStyle), hours);
  return {
    have,
    develop,
    missingFoundation,
    difficulty,
    difficultyLabel: (["Easier", "Moderate", "Stretch"] as const)[difficulty - 1],
    weeks,
    timeLabel: `${durationLabel(weeks)} at ${hours} hrs a week`,
  };
}

function whyFit(path: CareerPath, profile: Profile, b: ReturnType<typeof basics>, stated: boolean): string {
  const parts: string[] = [];
  const role = profile.role;
  const roleFits = role && matches(role, path.affinity.roleKeywords);

  if (stated) parts.push(`You said you're curious about ${lc(path.name.replace("Analyst", "analytics").replace("Scientist", "science"))}.`);

  if (b.have.length) {
    const skillsText = listJoin(b.have.slice(0, 3).map((h) => (h === "SQL fundamentals" ? "SQL" : lc(h))));
    parts.push(`Your ${skillsText} cover${b.have.length === 1 ? "s" : ""} part of the toolkit${roleFits ? `, and your work as ${article(role)} ${role} is a head start` : ""}.`);
  } else if (roleFits) {
    parts.push(`Your work as ${article(role)} ${role} is a reasonable starting point.`);
  }

  const want = profile.wants.find((w) => matches(w, path.affinity.wantKeywords));
  const enjoy = profile.enjoys.find((e) => matches(e, path.affinity.enjoyKeywords));
  if (want && enjoy) parts.push(`You told me you want ${lc(want)}, and you enjoy ${lc(enjoy)}.`);
  else if (want) parts.push(`You told me you want ${lc(want)}, which this path can offer.`);
  else if (enjoy) parts.push(`You enjoy ${lc(enjoy)}, which is a big part of this role.`);

  // Honest caveats
  if (path.baseDifficulty === 1 && profile.wants.includes("More meaningful analytical work"))
    parts.push("It's the smallest step from your current work, but has less of the deep analysis you said you want.");
  if (b.missingFoundation && path.foundations && path.baseDifficulty === 3)
    parts.push(`${path.foundations.skill.name} and statistics come first, so the climb is longer.`);
  else if (b.missingFoundation && path.foundations)
    parts.push(`You'd start with ${path.foundations.skill.name}, which you haven't mentioned using yet.`);

  if (!parts.length) return "Based on what you've shared so far, this is worth a look. Tell me more and I can be more specific.";
  return parts.join(" ");
}

function score(path: CareerPath, profile: Profile, b: ReturnType<typeof basics>, stated: boolean): number {
  let s = 0;
  if (stated) s += 4;
  s += b.have.length * 1.5;
  if (profile.role && matches(profile.role, path.affinity.roleKeywords)) s += 2;
  s += profile.wants.filter((w) => matches(w, path.affinity.wantKeywords)).length;
  s += profile.enjoys.filter((e) => matches(e, path.affinity.enjoyKeywords)).length;
  s += profile.interests.filter((i) => matches(i, path.affinity.interestKeywords)).length;
  s -= (b.difficulty - 1) * 0.5;
  return s;
}

export function personalizePath(path: CareerPath, profile: Profile, skills: Skill[], hours: HoursPerWeek): Omit<PersonalPath, "fitTag" | "tagTone"> {
  const stated = profile.targetPathIds.includes(path.id);
  const b = basics(path, profile, skills, hours);
  return { path, stated, ...b, score: score(path, profile, b, stated), whyFit: whyFit(path, profile, b, stated) };
}

/** Ranked paths with the prototype's tags: Strongest fit · Closest to now · Longer stretch. */
export function recommendPaths(profile: Profile, skills: Skill[], hours: HoursPerWeek): PersonalPath[] {
  const ranked = CAREER_PATHS.map((p) => personalizePath(p, profile, skills, hours)).sort(
    (a, b) => b.score - a.score || a.path.baseDifficulty - b.path.baseDifficulty,
  );
  const [top, ...rest] = ranked;
  const easiest = [...rest].sort((a, b) => a.difficulty - b.difficulty || a.weeks - b.weeks)[0];
  return ranked.map((r) => {
    if (r === top) return { ...r, fitTag: "Strongest fit", tagTone: "clay" as Tone };
    if (r.stated) return { ...r, fitTag: "You asked about this", tagTone: "info" as Tone };
    if (r === easiest && r.difficulty <= top.difficulty) return { ...r, fitTag: "Closest to now", tagTone: "info" as Tone };
    if (r.difficulty > top.difficulty || r.weeks > top.weeks) return { ...r, fitTag: "Longer stretch", tagTone: "muted" as Tone };
    return { ...r, fitTag: "Worth a look", tagTone: "muted" as Tone };
  });
}

export function comparisonRows(a: PersonalPath, b: PersonalPath) {
  const fit = (p: PersonalPath) =>
    p.stated ? "You asked about it" : p.have.length ? `Uses ${p.have.length} skill${p.have.length === 1 ? "" : "s"} you have` : "New ground for you";
  return [
    { k: "Core question", a: a.path.coreQuestion, b: b.path.coreQuestion },
    { k: "Main tools", a: a.path.mainTools, b: b.path.mainTools },
    { k: "Fit with you", a: fit(a), b: fit(b) },
    { k: "Transition (est.)", a: `${a.difficultyLabel} · ~${a.weeks} wks`, b: `${b.difficultyLabel} · ~${b.weeks} wks` },
    { k: "Growth path", a: a.path.growthPath, b: b.path.growthPath },
  ];
}

/* ---------------- AI insights (order, tag and "why it may fit" from the AI) ---------------- */

export const FIT_TAG_TONES: Record<string, Tone> = {
  "Strongest fit": "clay",
  "You asked about this": "info",
  "Closest to now": "info",
  "Longer stretch": "muted",
  "Worth a look": "muted",
};

export interface PathInsight {
  id: string;
  fitTag: string;
  whyFit: string;
}

/** Identifies the inputs the Explore cards depend on, so AI insights are reused only for the same inputs. */
export function pathsKey(profile: Profile, skills: Skill[], hours: HoursPerWeek): string {
  const p = profile;
  const sk = skills.filter((s) => s.status !== "developing").map((s) => `${s.name}:${s.status}`).sort();
  return shortHash(JSON.stringify([p.role, p.yearsExperience, p.industry, p.dayToDay, p.enjoys, p.blockers, p.wants, p.interests, p.targetPathIds, p.learningStyle, sk, hours]));
}

/** The rule-based cards, re-ordered and re-worded by AI insights. Numbers stay computed. */
export function applyInsights(base: PersonalPath[], insights: PathInsight[]): PersonalPath[] {
  const byId = new Map(base.map((b) => [b.path.id, b]));
  const ordered = insights.map((i) => byId.get(i.id)).filter((b): b is PersonalPath => !!b);
  if (ordered.length !== base.length) return base;
  return ordered.map((b, idx) => {
    const ins = insights[idx];
    return { ...b, fitTag: ins.fitTag, tagTone: FIT_TAG_TONES[ins.fitTag] ?? "muted", whyFit: ins.whyFit || b.whyFit };
  });
}
