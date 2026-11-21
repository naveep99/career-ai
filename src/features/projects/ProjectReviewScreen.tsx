"use client";

import Link from "next/link";
import type { ProjectContent, ReviewRating, SkillEvidenceLevel } from "@/domain/types";
import { useAppStore } from "@/store";
import { useHydrated } from "@/store/hydration";
import { projectSteps } from "@/domain/selectors";
import { projectWork, workHash } from "@/features/review/evidence";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Tag, type Tone } from "@/components/ui/Badges";
import { Disclosure } from "@/components/ui/Disclosure";
import { Skeleton } from "@/components/ui/Skeleton";
import { CheckIcon } from "@/components/icons";
import { AiModeNote } from "@/components/chat/AiModeNote";
import { lowerMid } from "@/lib/text";

export const LEVEL: Record<SkillEvidenceLevel, { label: string; tone: Tone }> = {
  demonstrated: { label: "Demonstrated · AI-reviewed", tone: "good" },
  ai_reviewed: { label: "AI-reviewed evidence", tone: "info" },
  evidence_submitted: { label: "Evidence submitted", tone: "warn" },
  practiced: { label: "Practised", tone: "muted" },
};

const RATING: Record<ReviewRating, { label: string; tone: Tone }> = {
  strong: { label: "Strong", tone: "good" },
  adequate: { label: "Adequate", tone: "info" },
  weak: { label: "Needs work", tone: "attention" },
  not_shown: { label: "Not shown", tone: "muted" },
};

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="caps m-0 mb-2 text-[12px] text-sub">{children}</h2>;
}

function Card({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={label} className={`flex flex-col rounded-[20px] bg-surface p-[18px] ${className}`}>
      {children}
    </section>
  );
}

/** Prototype 15 — the coach's review of a whole simulated project. */
export function ProjectReviewScreen({ content }: { content: ProjectContent }) {
  const hydrated = useHydrated();
  const prog = useAppStore((s) => s.projects[content.id]);
  const pending = useAppStore((s) => !!s.aiPending[`review:${content.id}`]);
  const error = useAppStore((s) => s.aiErrors[`review:${content.id}`]);
  const request = useAppStore((s) => s.requestProjectReview);
  const views = projectSteps(content, prog);
  const completed = views.filter((v) => v.state === "complete");
  const review = prog?.aiReview;
  const stale = !!review && workHash(projectWork(content, prog)) !== review.workHash;
  const stepTitle = (id: string | null) => {
    const v = views.find((x) => x.def.id === id);
    return v ? `Step ${v.index + 1} · ${v.def.title}` : null;
  };
  const back = `/projects/${content.id}`;
  const shortName = lowerMid(content.title.replace(/^Analyse an? |^Investigate an? |^Evaluate an? |^Design an? /, ""));

  if (!hydrated) {
    return (
      <Screen label="Project review">
        <PageHeader title="Review" backHref={back} backLabel="Back to project" />
        <div className="flex flex-col gap-3 px-5 pt-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-28 w-full" />
        </div>
      </Screen>
    );
  }

  const intro = !review && !pending;
  return (
    <Screen label="Project review">
      <PageHeader title={review ? (review.mode === "ai" ? "AI review" : "Review · demo") : "Review"} backHref={back} backLabel="Back to project" />
      <ScrollBody className="px-5 pt-2 pb-6">
        <AiModeNote />

        {pending && (
          <div role="status" aria-label="Reviewing your project" className="flex flex-col gap-3 pt-2">
            <p className="m-0 font-display text-[22px] font-bold">Reading your {shortName}…</p>
            <p className="m-0 text-[14px] text-sub">I&apos;m going through every step against this project&apos;s rubric. It can take up to a minute.</p>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {intro && (
          <div className="flex flex-col gap-4 pt-2">
            <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.02em]">Get an honest read on your work.</h1>
            {completed.length === 0 ? (
              <p className="m-0 text-[15px] leading-[1.5] text-sub">Complete at least one step and I&apos;ll review it. The full review needs every step.</p>
            ) : (
              <>
                <p className="m-0 text-[15px] leading-[1.5] text-sub">
                  I&apos;ll review your {completed.length === views.length ? "whole project" : `${completed.length} completed step${completed.length === 1 ? "" : "s"}`} against this project&apos;s rubric: how you framed the problem, read the data, reasoned, and what you recommend.
                </p>
                <ul className="m-0 flex list-none flex-col gap-2 rounded-[18px] bg-surface p-4 text-[14px] leading-[1.45]">
                  <li>It quotes your own words as evidence, and I check every quote against your work.</li>
                  <li>A skill counts as demonstrated only if every part it depends on is strong, in submitted work.</li>
                  <li>It&apos;s AI feedback on a simulated project. It can be wrong, and it isn&apos;t verification by an employer.</li>
                </ul>
                {!prog?.submission && <p className="m-0 text-[13.5px] text-sub">You haven&apos;t submitted yet, so skills can&apos;t be marked as demonstrated from this review. You can still use it to improve your work first.</p>}
              </>
            )}
          </div>
        )}

        {error && !pending && (
          <p role="alert" className="mt-4 mb-0 rounded-xl bg-clay-soft px-3.5 py-2.5 text-[14px] leading-[1.45] text-clay-deep">
            {error}
          </p>
        )}

        {review && !pending && (
          <div className="flex flex-col gap-4 pt-2">
            <div>
              <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.02em]">{review.headline}</h1>
              <p className="mt-2 mb-0 text-[15px] leading-[1.5] text-ink-2">{review.summary}</p>
              <p className="mt-2 mb-0 text-[12.5px] text-sub">
                {review.mode === "ai" ? "AI review" : "Scripted demo review"} · {new Date(review.reviewedAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                {review.confidence === "low" && review.mode === "ai" ? " · the reviewer wasn't confident in this read" : ""}
              </p>
            </div>

            {stale && (
              <p role="status" className="m-0 rounded-xl bg-warn-soft px-3.5 py-2.5 text-[14px] leading-[1.45] text-warn-ink">
                You&apos;ve changed your work since this review, so it may be out of date and its skill evidence wasn&apos;t applied to the new version. Review again when you&apos;re ready.
              </p>
            )}

            <Disclosure summary={<span className="text-[15px] font-semibold">Your submission</span>} buttonClassName="min-h-11 rounded-2xl bg-surface px-4">
              <div className="mt-2 flex flex-col gap-3 rounded-2xl bg-surface p-4">
                {views.map((v) => (
                  <div key={v.def.id}>
                    <h3 className="m-0 text-[14px] font-semibold">
                      Step {v.index + 1} · {v.def.title}
                    </h3>
                    <dl className="m-0 mt-1 flex flex-col gap-1.5">
                      {v.def.prompts.map((p) => (
                        <div key={p.id}>
                          <dt className="text-[12.5px] text-sub">{p.label}</dt>
                          <dd className="m-0 text-[14px] leading-[1.45] whitespace-pre-line">{v.progress?.answers[p.id]?.trim() || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </Disclosure>

            {review.didWell.length > 0 && (
              <Card label="What you did well">
                <H>What you did well</H>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {review.didWell.map((d) => (
                    <li key={d.point} className="flex gap-2 text-[15px] leading-[1.5]">
                      <CheckIcon size={16} strokeWidth={2.6} className="mt-1 flex-none text-good" />
                      <span>
                        {d.point}
                        {stepTitle(d.stepId) && <span className="block text-[12.5px] text-sub">{stepTitle(d.stepId)}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {review.improve.length > 0 && (
              <Card label="What could improve">
                <H>What could improve</H>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {review.improve.map((d) => (
                    <li key={d.point} className="flex gap-2 text-[15px] leading-[1.5]">
                      <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-clay" />
                      <span>
                        {d.point}
                        {stepTitle(d.stepId) && <span className="block text-[12.5px] text-sub">{stepTitle(d.stepId)}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                {review.whyItMatters && (
                  <div className="mt-3 rounded-[14px] bg-info-soft px-3.5 py-3">
                    <div className="caps text-[11.5px] text-navy">Why it matters</div>
                    <p className="m-0 mt-0.5 text-[14px] leading-[1.5]">{review.whyItMatters}</p>
                  </div>
                )}
              </Card>
            )}

            {review.mode === "ai" && (
              <Card label="Analytical reasoning">
                <H>Your analytical reasoning</H>
                <p className="m-0 text-[14.5px] leading-[1.5]">
                  <strong className="font-semibold">Strong: </strong>
                  {review.reasoning.strengths}
                </p>
                <p className="mt-2 mb-0 text-[14.5px] leading-[1.5]">
                  <strong className="font-semibold">Weaker: </strong>
                  {review.reasoning.weaknesses}
                </p>
              </Card>
            )}

            {review.mode === "ai" && (
              <Card label="Against the rubric">
                <H>Against this project&apos;s rubric</H>
                <ul className="m-0 flex list-none flex-col gap-3 p-0" aria-label="Rubric dimensions">
                  {review.dimensions.map((d) => (
                    <li key={d.id} className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14.5px] font-semibold">{d.label}</span>
                        <Tag tone={RATING[d.rating].tone}>{RATING[d.rating].label}</Tag>
                      </div>
                      {d.comment && <p className="m-0 text-[14px] leading-[1.45] text-ink-2">{d.comment}</p>}
                      {d.evidenceVerified && <blockquote className="m-0 border-l-2 border-line-strong pl-3 text-[13.5px] leading-[1.45] text-sub">“{d.evidence}”</blockquote>}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {review.recommendations.length > 0 && (
              <Card label="Recommendations">
                <H>To make it stronger</H>
                <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[14.5px] leading-[1.5]">
                  {review.recommendations.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </Card>
            )}

            <Card label="Skill evidence">
              <H>Where your skills are</H>
              <p className="m-0 mb-3 text-[13px] leading-[1.45] text-sub">From this project only. AI-reviewed evidence from a simulation, not employer verification.</p>
              <ul className="m-0 flex list-none flex-col gap-3 p-0" aria-label="Skills from this review">
                {review.skills.map((k) => (
                  <li key={k.skill} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14.5px] font-semibold">{k.skill}</span>
                      <Tag tone={LEVEL[k.level].tone}>{LEVEL[k.level].label}</Tag>
                    </div>
                    <p className="m-0 text-[13.5px] leading-[1.45] text-ink-2">{k.explanation}</p>
                    {k.evidenceVerified && <blockquote className="m-0 border-l-2 border-line-strong pl-3 text-[13px] leading-[1.45] text-sub">“{k.evidence}”</blockquote>}
                    {k.level !== "demonstrated" && k.unmet.length > 0 && review.mode === "ai" && (
                      <p className="m-0 text-[12.5px] text-sub">Needs strong evidence in: {k.unmet.join(", ").toLowerCase()}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>

            {review.nextSteps.length > 0 && (
              <section aria-label="Suggested next steps" className="rounded-[20px] bg-navy p-[18px] text-white">
                <div className="caps text-[11.5px] text-on-navy">Suggested next step{review.nextSteps.length > 1 ? "s" : ""}</div>
                <ul className="m-0 mt-1.5 flex list-none flex-col gap-1.5 p-0 text-[15px] leading-[1.5]">
                  {review.nextSteps.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </section>
            )}

            <p className="m-0 rounded-xl bg-muted px-3 py-2.5 text-[12.5px] leading-[1.45] text-sub">{review.limitation}</p>
          </div>
        )}
      </ScrollBody>

      <StickyFooter>
        {intro || error || stale ? (
          <div className="flex gap-2">
            <ButtonLink href={back} variant="outline" size="md" className="flex-1">
              {completed.length ? "Edit my work" : "Back to project"}
            </ButtonLink>
            {completed.length > 0 && (
              <Button size="md" className="flex-1" disabled={pending} onClick={() => void request(content.id)}>
                {review ? "Review again" : error ? "Try again" : "Get my review"}
              </Button>
            )}
          </div>
        ) : review && !pending ? (
          <div className="flex gap-2">
            <ButtonLink href={back} variant="outline" size="md" className="flex-1">
              Edit my work
            </ButtonLink>
            <ButtonLink href="/projects" size="md" className="flex-1">
              Continue
            </ButtonLink>
          </div>
        ) : (
          <Button size="md" disabled>
            Reviewing…
          </Button>
        )}
        {!prog?.submission && completed.length === views.length && (
          <Link href={back} className="text-center text-[13px] font-semibold">
            Submit the project to save skill evidence
          </Link>
        )}
      </StickyFooter>
    </Screen>
  );
}
