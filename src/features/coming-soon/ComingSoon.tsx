import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, Screen, ScrollBody } from "@/components/ui/Screen";
import { ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * Shared layout for planned sections (Weekly Review, My Career, Career Assets).
 * Explains what's coming, shows a clearly labelled illustration (never user data),
 * and links to the parts of CareerAI that work today.
 */

export type Accent = "info" | "good" | "clay";

const ACCENT: Record<Accent, { tile: string; icon: string }> = {
  info: { tile: "bg-info-soft", icon: "text-navy" },
  good: { tile: "bg-good-soft", icon: "text-good-ink" },
  clay: { tile: "bg-clay-soft", icon: "text-clay-ink" },
};

/** Subtle label used on the pages and on their entry links. */
export function ComingSoonPill({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex flex-none items-center gap-1.5 self-start rounded-full bg-muted px-2.5 py-1 text-[11.5px] font-semibold tracking-[.02em] text-sub", className)}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-clay" />
      Coming soon
    </span>
  );
}

export function ComingSoonScreen({
  label,
  header,
  pageTitle,
  accent,
  icon,
  title,
  description,
  preview,
  previewCaption,
  features,
  links,
}: {
  label: string;
  /** Detail screens: back/close header. Section tabs: a page title instead. */
  header?: { title: string; backHref: string; backLabel: string; close?: boolean };
  pageTitle?: string;
  accent: Accent;
  icon: ReactNode;
  title: string;
  description: string;
  preview: ReactNode;
  /** Read by screen readers in place of the decorative illustration */
  previewCaption: string;
  features: { title: string; text: string }[];
  links: { href: string; label: string; note?: string }[];
}) {
  const a = ACCENT[accent];
  return (
    <Screen label={label}>
      {header && <PageHeader title={header.title} backHref={header.backHref} backLabel={header.backLabel} close={header.close} />}
      {pageTitle && (
        <header className="flex-none px-5 pt-3 pb-1">
          <span className="font-display text-[28px] font-extrabold tracking-[-0.025em]">{pageTitle}</span>
        </header>
      )}
      <ScrollBody className="px-5 pt-3 pb-8">
        <div className="flex items-center justify-between gap-3">
          <span className={cn("flex h-14 w-14 flex-none items-center justify-center rounded-[18px]", a.tile, a.icon)}>{icon}</span>
          <ComingSoonPill />
        </div>
        <h1 className="mt-5 mb-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">{title}</h1>
        <p className="mt-2.5 mb-0 text-[15.5px] leading-[1.55] text-ink-2">{description}</p>

        <figure className="m-0 mt-6 rounded-[20px] border border-line bg-surface p-4">
          <figcaption className="mb-3 flex items-center justify-between gap-2">
            <span className="caps text-[11px] text-sub">Preview</span>
            <span className="text-[12px] text-sub">Illustration only, not your data</span>
          </figcaption>
          <span className="sr-only">{previewCaption}</span>
          <div aria-hidden="true">{preview}</div>
        </figure>

        <h2 className="caps mt-7 mb-3 text-[12px] text-sub">What it will bring</h2>
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {features.map((f) => (
            <li key={f.title} className="flex gap-3">
              <span aria-hidden="true" className={cn("mt-[7px] h-2 w-2 flex-none rounded-full", accent === "clay" ? "bg-clay" : accent === "good" ? "bg-good" : "bg-navy")} />
              <span>
                <span className="block text-[15px] font-semibold">{f.title}</span>
                <span className="block text-[14px] leading-[1.5] text-sub">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>

        <h2 className="caps mt-8 mb-2.5 text-[12px] text-sub">Available today</h2>
        <nav aria-label="Available today">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {links.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 text-navy no-underline hover:bg-muted-2 hover:text-navy">
                  <span className="flex flex-col">
                    <span className="text-[15px] font-semibold">{l.label}</span>
                    {l.note && <span className="text-[13px] text-sub">{l.note}</span>}
                  </span>
                  <ChevronRightIcon size={18} className="flex-none text-sub" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </ScrollBody>
    </Screen>
  );
}

/* ---------- Icons (decorative, 2px stroke like the rest of CareerAI) ---------- */

const svg = (children: ReactNode) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

/** A week with a look-back arrow: reflection. */
export const ReflectIcon = () =>
  svg(
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M14.5 15.5a2.5 2.5 0 1 1-1-2" />
      <path d="M13.6 12.2l-.1 1.4 1.4.1" />
    </>,
  );

/** Rising steps with an arrow: skills growing into a direction. */
export const GrowthIcon = () =>
  svg(
    <>
      <path d="M4 20h16" />
      <path d="M6 20v-4M10 20v-7M14 20v-10" />
      <path d="M17 9l3-3M20 6h-3M20 6v3" />
    </>,
  );

/** A briefcase: assets for the next opportunity. */
export const BriefcaseIcon = () =>
  svg(
    <>
      <rect x="3.5" y="7" width="17" height="12.5" rx="2.5" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
      <path d="M3.5 12.5h17M11 12.5v1.5h2v-1.5" />
    </>,
  );

/* ---------- Illustrations (abstract shapes, no numbers) ---------- */

const Bar = ({ w, tone = "bg-line-2" }: { w: string; tone?: string }) => <span className={cn("block h-2 rounded-full", tone)} style={{ width: w }} />;

export function WeeklyReviewPreview() {
  const rows: [string, string, string][] = [
    ["Milestones", "70%", "bg-navy/70"],
    ["Practice", "52%", "bg-good/60"],
    ["Project steps", "38%", "bg-clay/70"],
    ["Challenges", "28%", "bg-line-strong"],
  ];
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        <span className="font-display text-[15px] font-bold">Your week, looking back</span>
        <span className="flex gap-1">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <span key={i} className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[9.5px] font-semibold", [0, 2, 3, 5].includes(i) ? "bg-navy text-white" : "bg-muted text-sub")}>
              {d}
            </span>
          ))}
        </span>
      </div>
      <div className="flex flex-col gap-2.5">
        {rows.map(([label, w, tone]) => (
          <div key={label} className="grid grid-cols-[96px_1fr] items-center gap-3">
            <span className="text-[12.5px] text-sub">{label}</span>
            <span className="block h-2 rounded-full bg-muted">
              <span className={cn("block h-2 rounded-full", tone)} style={{ width: w }} />
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-[14px] bg-info-soft px-3.5 py-3">
        <span className="caps block text-[10.5px] text-navy">Next week&apos;s focus</span>
        <span className="mt-2 flex flex-col gap-1.5">
          <Bar w="85%" tone="bg-navy/25" />
          <Bar w="60%" tone="bg-navy/25" />
        </span>
      </div>
    </div>
  );
}

const LEVELS = ["Reported", "Developing", "Practised", "Demonstrated"];

export function CareerPreview() {
  const skills: [string, number][] = [
    ["Analytical thinking", 3],
    ["Communication", 2],
    ["Data tools", 4],
    ["Product sense", 1],
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[15px] font-bold">Example skill profile</span>
      </div>
      <div className="flex flex-col gap-3">
        {skills.map(([name, level]) => (
          <div key={name} className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium">{name}</span>
            <span className="grid grid-cols-4 gap-1">
              {LEVELS.map((l, i) => (
                <span key={l} className={cn("h-1.5 rounded-full", i < level ? (i === 3 ? "bg-good" : "bg-navy/60") : "bg-muted")} />
              ))}
            </span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1 text-[10.5px] leading-tight text-sub">
        {LEVELS.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      <div className="flex items-center gap-2 rounded-[14px] bg-good-soft px-3.5 py-3 text-[12.5px] text-good-ink">
        <span className="flex-none rounded-full bg-surface px-2.5 py-1 font-semibold whitespace-nowrap">Today</span>
        <span aria-hidden="true" className="h-px min-w-4 flex-1 border-t border-dashed border-good/50" />
        <span className="flex-none rounded-full bg-surface px-2.5 py-1 font-semibold whitespace-nowrap">Your next role</span>
      </div>
    </div>
  );
}

export function AssetsPreview({ source }: { source?: string }) {
  const docs: [string, string][] = [
    ["Portfolio case study", "bg-clay-soft"],
    ["Interview story", "bg-info-soft"],
    ["Résumé bullet points", "bg-good-soft"],
  ];
  return (
    <div className="flex flex-col gap-3">
      <span className="font-display text-[15px] font-bold">{source ? `From your work on a project like “${source}”` : "From the work you finish"}</span>
      {docs.map(([title, tone]) => (
        <div key={title} className="flex items-center gap-3 rounded-[14px] border border-line px-3 py-3">
          <span className={cn("flex h-11 w-9 flex-none flex-col justify-center gap-1 rounded-[6px] px-1.5", tone)}>
            <span className="block h-1 rounded-full bg-ink/20" />
            <span className="block h-1 w-2/3 rounded-full bg-ink/20" />
            <span className="block h-1 rounded-full bg-ink/20" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-[13.5px] font-semibold">{title}</span>
            <Bar w="90%" />
            <Bar w="55%" />
          </span>
        </div>
      ))}
    </div>
  );
}
