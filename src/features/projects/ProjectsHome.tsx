"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { getPath } from "@/data/paths";
import { projectsForPath } from "@/data/projects";
import { activeProject, projectStats, projectSteps } from "@/domain/selectors";
import { Screen, ScrollBody } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Badges";
import { ProgressSegments } from "@/components/ui/Progress";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import type { ProjectContent } from "@/domain/types";
import { lowerMid } from "@/lib/text";

/** Prototype 13 — projects tied to the roadmap, not a separate catalogue. */
export function ProjectsHome() {
  const router = useRouter();
  const plan = usePlanState();
  const startProject = useAppStore((s) => s.startProject);
  const evidence = useAppStore((s) => s.evidence);
  const goalPath = plan.goal ? getPath(plan.goal.pathId) : undefined;
  const primary = activeProject(plan);
  const pathProjects = goalPath ? projectsForPath(goalPath.id) : [];
  const statusOf = (id: string) => plan.projects[id]?.status;
  const otherActive = Object.values(plan.projects)
    .filter((p) => p.status === "active" && p.projectId !== primary?.content.id)
    .map((p) => pathProjects.find((c) => c.id === p.projectId))
    .filter((c): c is ProjectContent => !!c);
  const recommended = pathProjects.filter((c) => !statusOf(c.id) || statusOf(c.id) === "recommended" || statusOf(c.id) === "queued");
  const completed = pathProjects.filter((c) => statusOf(c.id) === "done");
  const developing = new Set(plan.skills.filter((k) => k.status === "developing").map((k) => k.name));

  const why = (c: ProjectContent) => {
    const onRoadmap = c.skills.filter((k) => developing.has(k));
    if (c.id === goalPath?.projectId) return "It's the project your roadmap builds towards.";
    if (onRoadmap.length) return `Practises ${onRoadmap.join(" and ")}, which ${onRoadmap.length === 1 ? "is" : "are"} on your roadmap.`;
    return `Uses ${c.skills.slice(0, 2).join(" and ")} in a new setting.`;
  };

  const start = (id: string) => {
    startProject(id);
    router.push(`/projects/${id}`);
  };

  return (
    <Screen label="Projects">
      <ScrollBody className="px-5 pt-4 pb-8">
        <h1 className="mx-1 my-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">Practice through real projects.</h1>
        <p className="mx-1 mt-2 mb-0 text-[15px] leading-[1.5] text-sub">Each project turns what you&apos;re learning into something you can show. All projects are simulated, with fictional data.</p>

        {!goalPath && (
          <div className="mt-5 flex flex-col items-start gap-3 rounded-[18px] bg-surface p-4">
            <p className="m-0 text-[15px] leading-[1.5]">Choose a career goal and your roadmap&apos;s project will appear here.</p>
            <ButtonLink href="/explore" size="md">
              Explore career paths
            </ButtonLink>
          </div>
        )}

        {primary && renderActive(primary.content)}

        {otherActive.length > 0 && (
          <section className="mt-6">
            <h2 className="caps mx-1 mt-0 mb-2.5 text-[12px] text-sub">Also in progress</h2>
            <div className="flex flex-col gap-2">
              {otherActive.map((c) => (
                <div key={c.id}>{renderRow(c)}</div>
              ))}
            </div>
          </section>
        )}

        {recommended.length > 0 && (
          <section className="mt-6">
            <h2 className="caps mx-1 mt-0 mb-1 text-[12px] text-sub">Recommended for you</h2>
            <p className="mx-1 mt-0 mb-2.5 text-[13px] text-sub">Picked for your {goalPath?.name} goal and the skills in your plan.</p>
            <div className="flex flex-col gap-3">
              {recommended.map((c) => (
                <article key={c.id} aria-labelledby={`proj-${c.id}`} className="flex flex-col gap-2.5 rounded-[20px] bg-surface p-[18px]">
                  <div className="flex flex-wrap gap-2 text-[12.5px] text-sub">
                    <Tag tone="muted">{c.duration}</Tag>
                    <Tag tone="info">{c.level}</Tag>
                  </div>
                  <h3 id={`proj-${c.id}`} className="m-0 font-display text-[18px] leading-[1.3] font-bold">
                    {c.title}
                  </h3>
                  <p className="m-0 text-[14px] leading-[1.5] text-sub">{c.shortBrief}</p>
                  <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Skills">
                    {c.skills.map((k) => (
                      <li key={k} className="rounded-full border border-dashed border-line-dashed px-2.5 py-1 text-[12.5px]">
                        {k}
                      </li>
                    ))}
                  </ul>
                  <p className="m-0 text-[13.5px] leading-[1.45]">
                    <strong className="font-semibold">Why for you:</strong> {why(c)}
                  </p>
                  <div className="flex gap-2">
                    <Button size="md" className="flex-1" onClick={() => start(c.id)}>
                      Start project
                    </Button>
                    <ButtonLink href={`/projects/${c.id}`} size="md" variant="outline" className="flex-none">
                      Preview
                    </ButtonLink>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {completed.length > 0 && (
          <section className="mt-6">
            <h2 className="caps mx-1 mt-0 mb-2.5 text-[12px] text-sub">Completed</h2>
            <div className="flex flex-col gap-2">
              {completed.map((c) => {
                const ev = evidence.find((e) => e.kind === "project" && e.refId === c.id);
                return (
                  <Link key={c.id} href={`/projects/${c.id}`} className="flex items-center gap-3 rounded-[16px] bg-surface p-3.5 text-ink no-underline hover:text-ink">
                    <CheckIcon size={18} strokeWidth={2.6} className="flex-none text-good" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[15px] font-semibold">{c.title}</span>
                      <span className="text-[12.5px] text-sub">Submitted · saved as evidence of practice{ev ? ` · ${ev.detail}` : ""}</span>
                    </span>
                    <ChevronRightIcon size={16} className="flex-none text-sub" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {goalPath && (
          <Link href="/practice" className="mt-6 flex items-center justify-between rounded-[16px] border border-dashed border-line-dashed p-4 text-[14px] text-navy no-underline hover:text-navy">
            <span>
              <strong className="font-semibold">Warm up first?</strong> Short practice sets build the skills these projects use.
            </span>
            <ChevronRightIcon size={16} className="flex-none" />
          </Link>
        )}
      </ScrollBody>
    </Screen>
  );

  function renderActive(content: ProjectContent) {
    const prog = plan.projects[content.id];
    const stats = projectStats(content, prog);
    const steps = projectSteps(content, prog);
    const next = stats.currentIndex >= 0 ? steps[stats.currentIndex] : undefined;
    return (
      <section className="mt-5">
        <h2 className="caps mx-1 mt-0 mb-2.5 text-[12px] text-sub">{stats.complete && !stats.submitted ? "Ready to submit" : "Active project"}</h2>
        <article aria-label={`Active project: ${content.title}`} className="flex flex-col gap-2.5 rounded-[20px] bg-surface p-[18px]">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-sub">
            <Tag tone="clay">
              Step {stats.stepNumber} of {stats.total}
            </Tag>
            <span>{content.duration}</span>
          </div>
          <h3 className="m-0 font-display text-[19px] leading-[1.3] font-bold">{content.title}</h3>
          <p className="m-0 text-[14px] leading-[1.5] text-sub">{content.shortBrief}</p>
          <ProgressSegments count={stats.total} current={stats.done} label={`${stats.done} of ${stats.total} steps done`} />
          <div className="mt-1 flex items-center gap-3">
            <span className="flex-1 text-[14px]">
              {next ? (
                <>
                  <span className="text-sub">Next:</span> {lowerMid(next.def.title)}
                </>
              ) : stats.complete ? (
                "All steps done"
              ) : (
                "Finish earlier steps to unlock the rest"
              )}
            </span>
            <ButtonLink href={`/projects/${content.id}${next ? `#step-${next.def.id}` : ""}`} size="sm">
              {stats.complete && !stats.submitted ? "Submit" : "Continue"}
            </ButtonLink>
          </div>
        </article>
      </section>
    );
  }

  function renderRow(content: ProjectContent) {
    const stats = projectStats(content, plan.projects[content.id]);
    return (
      <Link href={`/projects/${content.id}`} className="flex items-center gap-3 rounded-[16px] bg-surface p-3.5 text-ink no-underline hover:text-ink">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] font-semibold">{content.title}</span>
          <span className="text-[12.5px] text-sub">
            {stats.done} of {stats.total} steps done
          </span>
        </span>
        <ChevronRightIcon size={16} className="flex-none text-sub" />
      </Link>
    );
  }
}
