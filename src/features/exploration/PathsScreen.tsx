"use client";

import { useState } from "react";
import { useAppStore } from "@/store";
import { MORE_PATHS } from "@/data/paths";
import type { PersonalPath } from "./personalize";
import { usePersonalPaths } from "./usePersonalPaths";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageHeader, Screen, ScrollBody } from "@/components/ui/Screen";
import { Tag } from "@/components/ui/Badges";
import { ButtonLink } from "@/components/ui/Button";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { ChevronDownIcon, ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** Prototype 05. Three personalised directions; more on request, each discussable with the coach. */
export function PathsScreen() {
  const profile = useAppStore((s) => s.profile);
  const { paths, loading } = usePersonalPaths();
  // undefined = default (the top recommendation); null = all collapsed. Derived at render time so it
  // follows the user's saved profile rather than the state at first (pre-hydration) render.
  const [openChoice, setOpen] = useState<string | null | undefined>(undefined);
  const open = openChoice === undefined ? (paths[0]?.path.id ?? null) : openChoice;
  const [more, setMore] = useState(false);
  const [askAbout, setAskAbout] = useState<(typeof MORE_PATHS)[number] | null>(null);

  const intro = profile.role
    ? `Three directions that build on your experience as ${/^[aeiou]/i.test(profile.role) ? "an" : "a"} ${profile.role}. Tap one to see why it might fit.`
    : "Three directions that could fit what you've told me. Tap one to see why it might fit.";

  return (
    <Screen label="Explore career paths">
      <PageHeader title="Explore" backHref="/start/snapshot" backLabel="Back to snapshot" />
      <ScrollBody className="px-5 pt-2.5 pb-7">
        <h1 className="mx-1 my-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">You have more options than you think.</h1>
        <p className="mx-1 mt-2.5 mb-5 text-[15px] leading-[1.5] text-sub">{intro}</p>

        <div className="flex flex-col gap-3" aria-busy={loading || undefined}>
          {loading
            ? paths.map((p) => <PathCardSkeleton key={p.path.id} />)
            : paths.map((p) => (
                <PathCard key={p.path.id} p={p} open={open === p.path.id} onToggle={() => setOpen(open === p.path.id ? null : p.path.id)} topName={paths[0].path.name} />
              ))}
        </div>
        <p className="mx-1 mt-3 mb-0 text-[12.5px] leading-[1.45] text-sub">
          Time and difficulty are estimates based on what you&apos;ve told me and your weekly hours, not guarantees.
        </p>

        {!more ? (
          <button
            type="button"
            onClick={() => setMore(true)}
            className="mt-4 h-[52px] w-full rounded-2xl border border-dashed border-line-dashed bg-transparent text-[15px] font-semibold text-navy"
          >
            Explore more paths
          </button>
        ) : (
          <div className="mt-[22px] animate-rise">
            <h2 className="caps mx-1 mt-0 mb-2.5 text-[12px] text-sub">Also worth a look</h2>
            <ul className="m-0 list-none overflow-hidden rounded-[18px] bg-surface p-0">
              {MORE_PATHS.map((m, i) => (
                <li key={m.id} className={cn(i > 0 && "border-t border-line")}>
                  <button
                    type="button"
                    onClick={() => setAskAbout(m)}
                    aria-label={`Ask your coach about ${m.name}`}
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-muted-2"
                  >
                    <span className="flex flex-1 flex-col gap-0.5">
                      <span className="text-[15px] font-semibold">{m.name}</span>
                      <span className="text-[13px] leading-[1.45] text-sub">{m.line}</span>
                    </span>
                    <ChevronRightIcon size={18} className="flex-none text-sub" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mx-1 mt-3 mb-0 text-[13px] leading-[1.5] text-sub">Curious about one of these? Tap it to ask your coach and we&apos;ll explore it together.</p>
          </div>
        )}
      </ScrollBody>

      {askAbout && (
        <CoachSheet
          open
          onClose={() => setAskAbout(null)}
          context={`more:${askAbout.id}`}
          topic={askAbout.name}
          greeting={`${askAbout.name}: ${askAbout.line} What would you like to know?`}
          withComposer
          composerPlaceholder={`Ask about ${askAbout.name}...`}
        />
      )}
    </Screen>
  );
}

/** Same footprint as a collapsed PathCard, while the coach personalises the paths. */
function PathCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-[20px] bg-surface p-[18px]" role="presentation">
      <Skeleton className="h-5 w-24 rounded-full" />
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-4 w-56" />
    </div>
  );
}

function PathCard({ p, open, onToggle, topName }: { p: PersonalPath; open: boolean; onToggle: () => void; topName: string }) {
  const isTop = p.path.name === topName;
  const seg = (on: boolean) => cn("h-1.5 w-3.5 rounded-[3px]", on ? "bg-clay" : "bg-line");
  return (
    <article className="flex flex-col gap-3 rounded-[20px] bg-surface p-[18px] animate-rise" aria-labelledby={`path-${p.path.id}`}>
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex flex-col gap-1">
          <Tag tone={p.tagTone}>{p.fitTag}</Tag>
          <h2 id={`path-${p.path.id}`} className="mt-0.5 mb-0 font-display text-[20px] font-bold tracking-[-0.01em]">
            {p.path.name}
          </h2>
        </div>
        <div className="flex flex-none flex-col items-end gap-[5px] pt-1">
          <span className="flex gap-[3px]" aria-hidden="true">
            <span className={seg(p.difficulty >= 1)} />
            <span className={seg(p.difficulty >= 2)} />
            <span className={seg(p.difficulty >= 3)} />
          </span>
          <span className="text-[12px] text-sub">
            <span className="sr-only">Transition: </span>
            {p.difficultyLabel}
          </span>
        </div>
      </div>
      <p className="m-0 text-[15px] leading-[1.5]">{p.path.summary}</p>
      <p className="m-0 text-[14px] leading-[1.5] text-sub">
        <strong className="font-semibold text-ink">Why it may fit: </strong>
        {p.whyFit}
      </p>
      <p className="m-0 text-[13px] text-sub">
        Learning investment (estimate): <span className="font-medium text-ink">{p.timeLabel}</span>
      </p>
      {open && (
        <div className="flex flex-col gap-3 border-t border-line pt-3 animate-rise">
          <div>
            <h3 className="caps mt-0 mb-2 text-[12px] tracking-[.06em] text-sub">You already bring</h3>
            {p.have.length ? (
              <div className="flex flex-wrap gap-1.5">
                {p.have.map((h) => (
                  <span key={h} className="rounded-full bg-good-soft px-2.5 py-1.5 text-[13px] font-medium text-good">
                    {h}
                  </span>
                ))}
              </div>
            ) : (
              <p className="m-0 text-[13px] text-sub">None you&apos;ve mentioned yet. Add skills in your snapshot if I missed some.</p>
            )}
          </div>
          <div>
            <h3 className="caps mt-0 mb-2 text-[12px] tracking-[.06em] text-sub">You&apos;d develop</h3>
            <div className="flex flex-wrap gap-1.5">
              {p.develop.slice(0, 6).map((g) => (
                <span key={g} className="rounded-full border border-dashed border-line-dashed px-2.5 py-1.5 text-[13px]">
                  {g}
                </span>
              ))}
            </div>
          </div>
          <p className="m-0 rounded-xl bg-canvas px-3 py-2.5 text-[14px] leading-[1.5]">
            <span className="text-sub">Example work: </span>
            {p.path.exampleWork}
          </p>
          <ButtonLink href={`/explore/${p.path.id}`} size="md" block>
            {isTop ? "See the full path" : `See the ${p.path.name} path`}
          </ButtonLink>
        </div>
      )}
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex h-10 items-center gap-1.5 self-start p-0 text-[14px] font-semibold text-navy">
        {open ? "Show less" : "Skills, example work and more"}
        <ChevronDownIcon size={16} className={cn("transition-transform duration-200", open && "rotate-180")} />
      </button>
    </article>
  );
}
