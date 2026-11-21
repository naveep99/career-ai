/**
 * Explore screen insights. Code computes every number on the cards (skills you have / would develop,
 * difficulty, weeks) with the same functions the roadmap uses; the model only ranks the supported
 * paths and writes each card's tag and "Why it may fit" line. Invalid output falls back to the
 * rule-based cards, so the screen always has something true to show.
 */
import type { HoursPerWeek, Profile, Skill } from "@/domain/types";
import { pathsKey, recommendPaths, type PathInsight, type PersonalPath } from "@/features/exploration/personalize";
import { AIError, asAIError } from "../errors";
import { cleanText } from "../guard";
import { BASE_POLICY, PATH_INSIGHTS_TASK } from "../policy";
import { FIT_TAGS, PathInsightsSchema, type PathInsightsOutput } from "../schemas";
import { bullets, untrusted } from "../context/builder";
import { recordMock, runModel, type AIRuntime } from "../runtime";

export interface PathsRequest {
  profile: Profile;
  skills: Skill[];
  hours: HoursPerWeek;
}

export interface PathsOutput {
  mode: "openai" | "mock" | "fallback";
  /** The inputs these insights belong to (see pathsKey) */
  key: string;
  paths: PathInsight[];
}

export const WHY_FIT_MAX = 300;

const fromRules = (base: PersonalPath[]): PathInsight[] => base.map((b) => ({ id: b.path.id, fitTag: b.fitTag, whyFit: b.whyFit }));

export function buildPathsContext(req: PathsRequest, base: PersonalPath[]): string {
  const p = req.profile;
  const known = [
    p.role && `Role: ${p.role}${p.yearsExperience ? ` (${p.yearsExperience})` : ""}${p.industry ? `, ${p.industry}` : ""}`,
    p.dayToDay && `Day to day: ${p.dayToDay}`,
    p.enjoys.length && `Enjoys: ${p.enjoys.join("; ")}`,
    p.blockers.length && `Frustrations: ${p.blockers.join("; ")}`,
    p.wants.length && `Wants: ${p.wants.join("; ")}`,
    p.interests.length && `Curious about: ${p.interests.join("; ")}`,
    p.learningStyle && `Learns by: ${p.learningStyle}`,
    `Reported skills: ${req.skills.filter((s) => s.status !== "developing").map((s) => s.name).join(", ") || "none given"}`,
  ].filter(Boolean) as string[];
  const paths = base.map((b) =>
    [
      `### ${b.path.name} [id ${b.path.id}]`,
      b.path.summary,
      `Core question: ${b.path.coreQuestion}`,
      b.stated ? "The user said they're curious about this direction." : "",
      `Skills they already have for it: ${b.have.join(", ") || "none mentioned"}`,
      `They'd develop: ${b.develop.slice(0, 6).join(", ")}`,
      b.missingFoundation && b.path.foundations ? `Needs ${b.path.foundations.skill.name} first (not mentioned yet).` : "",
      `Transition (estimate): ${b.difficultyLabel}, ${b.timeLabel}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return [
    `## The user (as they described themselves)\n${untrusted("profile", known.join("\n"))}`,
    `## Weekly time\n${req.hours} hrs a week`,
    `## Career paths to rank (use these ids)\n${paths.join("\n\n")}`,
    `## Allowed fit tags\n${bullets([...FIT_TAGS])}`,
  ].join("\n\n");
}

/** Shape the model's ranking into card insights, or throw `invalid_output`. Pure; unit-tested. */
export function validatePathInsights(out: PathInsightsOutput, base: PersonalPath[], notes: string[] = []): PathInsight[] {
  const ids = base.map((b) => b.path.id);
  const got = out.paths.map((p) => p.id);
  if (got.length !== ids.length || new Set(got).size !== ids.length || !got.every((id) => ids.includes(id))) {
    throw new AIError("invalid_output", `path ids ${got.join(",")}`);
  }
  return out.paths.map((p, i) => {
    let fitTag: string = (FIT_TAGS as readonly string[]).includes(p.fitTag) ? p.fitTag : "Worth a look";
    if (i === 0) fitTag = "Strongest fit";
    else if (fitTag === "Strongest fit") fitTag = "Worth a look";
    const why = cleanText(p.whyFit, 2000).replace(/\s+/g, " ").trim();
    const rule = base.find((b) => b.path.id === p.id)!;
    const ok = why.length > 0 && why.length <= WHY_FIT_MAX;
    if (!ok) notes.push(`whyfit_rejected:${p.id}`);
    return { id: p.id, fitTag, whyFit: ok ? why : rule.whyFit };
  });
}

export async function pathInsights(rt: AIRuntime, req: PathsRequest, signal?: AbortSignal): Promise<PathsOutput> {
  const started = Date.now();
  const base = recommendPaths(req.profile, req.skills, req.hours);
  const key = pathsKey(req.profile, req.skills, req.hours);

  if (rt.config.mode !== "openai") {
    recordMock(rt, "path_insights", started);
    return { mode: "mock", key, paths: fromRules(base) };
  }

  const notes: string[] = [];
  const input = buildPathsContext(req, base);
  try {
    const { value, reused } = await rt.cache.run(`paths:${key}`, async () => {
      const res = await runModel(
        rt,
        { purpose: "path_insights", instructions: `${BASE_POLICY}\n\n${PATH_INSIGHTS_TASK}`, input, schema: PathInsightsSchema, schemaName: "path_insights", contextChars: input.length, truncated: [], signal },
        notes,
      );
      return validatePathInsights(res.data, base, notes);
    });
    if (reused) notes.push("dedupe_hit");
    return { mode: "openai", key, paths: value };
  } catch (e) {
    const err = asAIError(e);
    if (err.kind === "aborted") throw err;
    console.warn(`[careerai-ai] paths fallback: ${err.kind}${err.detail ? `: ${err.detail}` : ""}`);
    return { mode: "fallback", key, paths: fromRules(base) };
  }
}
