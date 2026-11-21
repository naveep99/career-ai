import type { Profile, Skill } from "@/domain/types";

/**
 * The coach's read on the snapshot. This is an inference, never stored on the profile,
 * and always shown labelled as the coach's view rather than a fact.
 */
export function coachRead(profile: Profile, skills: Skill[]): string {
  const reported = skills.filter((s) => s.status === "reported");
  const analytic = /analy|data|\bbi\b|report/i.test(profile.role);
  const groundwork = /report|clean|manual|repetit|ad-hoc|ops|operation/i.test(profile.dayToDay);

  if (profile.situation === "new")
    return "You're early in your career, which is an advantage: small habits now compound. Let's look at directions that build on your current role rather than replacing it.";
  if (analytic && groundwork)
    return "I don't think you need to start your career over. You may already have skills that transfer into more analytical roles. Let's explore a few directions and see which ones fit your interests and strengths.";
  if (profile.situation === "switch" && profile.role)
    return `Your experience as a ${profile.role} counts for more than you might think in a switch. Let's look at which moves use it best.`;
  if (reported.length >= 2)
    return `You've mentioned ${reported.length} skills you already use. Some of these probably transfer further than you think. Let's explore a few directions and see which fit.`;
  if (!profile.role && !profile.wants.length)
    return "I don't know enough yet to have a strong view, and that's fine. Let's look at a few directions anyway; your reactions will tell us a lot.";
  return "From what you've told me, you have a real base to build on. Let's explore a few directions and see which ones fit your interests and strengths.";
}
