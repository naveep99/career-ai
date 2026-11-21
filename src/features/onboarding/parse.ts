/**
 * Mock language understanding for onboarding.
 *
 * Two levels:
 *  - `extractConfident(text)` pulls facts the user clearly stated, for ANY slot
 *    ("I'm a data analyst with 2 years in fintech" fills role, experience and industry),
 *    so the coach doesn't ask for things it already knows.
 *  - `parseForSlot(slot, text)` interprets an answer to the question being asked; it
 *    falls back to the user's own words rather than inventing a structured value.
 *
 * A live model would replace this file; the output shape (ProfilePatch) stays the same.
 */
import type { HoursPerWeek, ProfilePatch, SlotId } from "@/domain/types";

const ROLES = [
  "data analyst", "business analyst", "product analyst", "bi analyst", "operations analyst", "marketing analyst",
  "financial analyst", "finance analyst", "data scientist", "data engineer", "software engineer", "developer",
  "product manager", "project manager", "designer", "ux designer", "marketing executive", "marketing associate",
  "consultant", "account manager", "sales executive", "customer success", "operations executive", "operations associate",
  "hr executive", "recruiter", "teacher", "researcher", "accountant", "intern",
];

const INDUSTRIES: [string, string][] = [
  ["fintech", "Fintech"], ["bank", "Banking"], ["insurance", "Insurance"], ["e-commerce", "E-commerce"],
  ["ecommerce", "E-commerce"], ["retail", "Retail"], ["quick commerce", "Quick commerce"], ["food delivery", "Food delivery"],
  ["healthcare", "Healthcare"], ["health tech", "Health tech"], ["edtech", "Edtech"], ["education", "Education"],
  ["saas", "SaaS"], ["consulting", "Consulting"], ["logistics", "Logistics"], ["gaming", "Gaming"], ["media", "Media"],
  ["telecom", "Telecom"], ["manufacturing", "Manufacturing"], ["travel", "Travel"], ["real estate", "Real estate"],
];

const SKILLS: [RegExp, string][] = [
  [/\bexcel\b|spreadsheet|google sheets/i, "Excel"],
  [/\badvanced sql\b|window function/i, "Advanced SQL"],
  [/\bsql\b/i, "SQL fundamentals"],
  [/\bpython\b|pandas/i, "Python"],
  [/\btableau\b/i, "Tableau"],
  [/power ?bi/i, "Power BI"],
  [/\blooker\b/i, "Looker"],
  [/\bstatistic/i, "Statistics"],
  [/\breport/i, "Reporting"],
  [/dashboard/i, "Dashboards"],
  [/clean(ing)? (the )?data|data clean|data prep/i, "Data cleaning"],
  [/stakeholder/i, "Stakeholder communication"],
  [/present(ation|ing)/i, "Presentations"],
  [/\bfigma\b/i, "Figma"],
  [/javascript|typescript|\breact\b/i, "JavaScript"],
  [/\bjira\b/i, "Jira"],
  [/a\/b|experiment/i, "Experimentation"],
  [/project manag/i, "Project management"],
];

/** Canonical skill names (what path matching recognises). */
export const CANONICAL_SKILLS = Array.from(new Set(SKILLS.map(([, name]) => name)));

const DIRECTIONS: [RegExp, { label: string; pathId?: string }][] = [
  [/product analy/i, { label: "Product analytics", pathId: "product-analyst" }],
  [/data scien|machine learning|\bml\b/i, { label: "Data science", pathId: "data-scientist" }],
  [/business analy/i, { label: "Business analysis", pathId: "business-analyst" }],
  [/\bbi\b|business intelligence/i, { label: "BI / dashboards" }],
  [/analytics engineer/i, { label: "Analytics engineering" }],
  [/data engineer/i, { label: "Data engineering" }],
  [/product manag/i, { label: "Product management" }],
  [/strategy/i, { label: "Strategy" }],
  [/marketing/i, { label: "Marketing analytics" }],
];

const WANTS: [RegExp, string][] = [
  [/earn|pay|salary|money|compensation/i, "Higher earning potential"],
  [/grow|growth|learn/i, "Better growth"],
  [/meaningful|impact|real analysis|deeper|analytical/i, "More meaningful analytical work"],
  [/better role|promotion|senior|next role|better job/i, "A clear path to a better role"],
  [/balance|less stress|burn/i, "Better work-life balance"],
];

const NUMBER_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, a: 1, an: 1 };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());
const clip = (s: string, n = 140) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

/** Known role names only, unless `lenient` (used when the coach actually asked for the role). */
export function extractRole(text: string, lenient = false): string | undefined {
  const t = text.toLowerCase();
  const known = ROLES.find((r) => t.includes(r));
  if (known) return titleCase(known);
  if (!lenient) return undefined;
  const m = text.match(/\b(?:i'?m an?|i am an?|i work as an?|working as an?)\s+([a-z][a-z /&-]{2,40}?)(?:\s+(?:at|in|for|with)\b|[,.]|$)/i);
  return m ? titleCase(m[1].trim()) : undefined;
}

export function extractExperience(text: string): string | undefined {
  const m = text.match(/\b(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|a|an)\s*(?:\+\s*)?(years?|yrs?|months?)\b/i);
  if (m) {
    const n = Number(m[1]) || NUMBER_WORDS[m[1].toLowerCase()] || 1;
    const unit = m[2].toLowerCase().startsWith("m") ? "month" : "year";
    return `${n} ${unit}${n === 1 ? "" : "s"}`;
  }
  if (/first job|just started|new grad|fresher|graduat/i.test(text)) return "Less than a year";
  return undefined;
}

export function extractIndustry(text: string): string | undefined {
  const t = text.toLowerCase();
  return INDUSTRIES.find(([k]) => t.includes(k))?.[1];
}

export function extractSkills(text: string): string[] {
  const out: string[] = [];
  for (const [re, name] of SKILLS) {
    if (re.test(text) && !out.includes(name)) {
      // "advanced sql" shouldn't also produce "SQL fundamentals"
      if (name === "SQL fundamentals" && out.includes("Advanced SQL")) continue;
      out.push(name);
    }
  }
  return out;
}

export function extractDirections(text: string): { interests: string[]; targetPathIds: string[] } {
  const interests: string[] = [];
  const targetPathIds: string[] = [];
  for (const [re, d] of DIRECTIONS) {
    if (re.test(text)) {
      interests.push(d.label);
      if (d.pathId) targetPathIds.push(d.pathId);
    }
  }
  return { interests, targetPathIds };
}

export function extractWants(text: string): string[] {
  return WANTS.filter(([re]) => re.test(text)).map(([, w]) => w);
}

export function extractHours(text: string): HoursPerWeek | undefined {
  const m = text.match(/(\d+)\s*(?:[-–to ]+\s*(\d+))?\s*\+?\s*(?:hours?|hrs?|h)\b/i);
  if (m) {
    const n = Number(m[2] ?? m[1]);
    return n <= 3 ? 3 : n <= 6 ? 5 : 8;
  }
  if (/not much|very little|barely|a couple/i.test(text)) return 3;
  if (/a lot|plenty|loads/i.test(text)) return 8;
  return undefined;
}

/** Facts the user clearly stated, regardless of which question was asked. */
export function extractConfident(text: string): ProfilePatch {
  const patch: ProfilePatch = {};
  const role = extractRole(text);
  if (role) patch.role = role;
  const exp = extractExperience(text);
  if (exp) patch.yearsExperience = exp;
  const industry = extractIndustry(text);
  if (industry) patch.industry = industry;
  const skills = extractSkills(text);
  if (skills.length) patch.skills = skills;
  const dir = extractDirections(text);
  if (dir.interests.length) Object.assign(patch, dir);
  return patch;
}

/**
 * Interpret an answer to `slot`. Returns null when the answer can't be used for this slot
 * (only for slots that need a structured value, e.g. hours).
 */
export function parseForSlot(slot: SlotId, text: string): ProfilePatch | null {
  const said = clip(cap(text.trim()));
  switch (slot) {
    case "role":
      return { role: extractRole(text, true) ?? clip(titleCase(text.trim().replace(/^(i'?m|i am)\s+(an?\s+)?/i, "")), 48) };
    case "experience":
      return { yearsExperience: extractExperience(text) ?? said };
    case "industry":
      return { industry: extractIndustry(text) ?? clip(cap(text.trim()), 48) };
    case "dayToDay": {
      const skills = extractSkills(text);
      return { dayToDay: said, ...(skills.length ? { skills } : {}) };
    }
    case "skills": {
      const skills = extractSkills(text);
      return { skills: skills.length ? skills : [clip(cap(text.trim()), 40)] };
    }
    case "enjoys":
      return { enjoys: [said] };
    case "frustrations":
      return { blockers: [said] };
    case "aspirations": {
      const wants = extractWants(text);
      const dir = extractDirections(text);
      return { wants: wants.length ? wants : [said], ...(dir.interests.length ? dir : {}) };
    }
    case "directions": {
      if (/not sure|no idea|don'?t know|open/i.test(text)) return { interests: ["Open to ideas"] };
      const dir = extractDirections(text);
      return dir.interests.length ? dir : { interests: [clip(cap(text.trim()), 48)] };
    }
    case "learningStyle":
      return { learningStyle: clip(cap(text.trim()), 48) };
    case "hours": {
      const hours = extractHours(text);
      return hours ? { hours } : null;
    }
  }
}

/** Short labels for the "Your profile so far" strip. */
export function factsFor(patch: ProfilePatch): string[] {
  const f: string[] = [];
  if (patch.role) f.push(patch.role);
  if (patch.yearsExperience) f.push(/year|month/.test(patch.yearsExperience) ? `${patch.yearsExperience} experience` : patch.yearsExperience);
  if (patch.industry) f.push(patch.industry);
  if (patch.dayToDay) f.push(clip(patch.dayToDay, 30));
  patch.skills?.forEach((s) => f.push(s));
  patch.enjoys?.forEach((s) => f.push(`Enjoys: ${clip(s.toLowerCase(), 24)}`));
  patch.blockers?.forEach((s) => f.push(clip(s, 30)));
  patch.wants?.forEach((s) => f.push(`Wants: ${clip(s.toLowerCase(), 26)}`));
  patch.interests?.forEach((s) => f.push(`Curious: ${s.toLowerCase()}`));
  if (patch.learningStyle) f.push(`Learns: ${clip(patch.learningStyle.toLowerCase(), 24)}`);
  if (patch.hours) f.push(`~${patch.hours === 3 ? "2–3" : patch.hours === 8 ? "8+" : "5"} hrs a week`);
  return f;
}
