"use client";

import { useId, useState, type ReactNode } from "react";
import { useAppStore } from "@/store";
import type { Profile } from "@/domain/types";
import { coachRead } from "./insight";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CoachMark } from "@/components/ui/CoachMark";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

type ListKey = "blockers" | "wants" | "enjoys" | "interests";

/** Prototype 04. Everything shown is what the user said, except the clearly labelled "What I think". */
export function SnapshotScreen() {
  const profile = useAppStore((s) => s.profile);
  const skills = useAppStore((s) => s.skills);
  const ob = useAppStore((s) => s.onboarding);
  const hours = useAppStore((s) => s.hoursPerWeek);
  const hoursConfirmed = useAppStore((s) => s.hoursConfirmed);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const addSkill = useAppStore((s) => s.addReportedSkill);
  const removeSkill = useAppStore((s) => s.removeSkill);
  const [editing, setEditing] = useState(false);
  const [sheet, setSheet] = useState(false);

  const reported = skills.filter((k) => k.status === "reported");
  const nothingYet = ob.status === "not_started" && !profile.role && !reported.length;

  if (nothingYet) {
    return (
      <Screen label="Career snapshot">
        <PageHeader title="Career snapshot" backHref="/start" />
        <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
          <CoachMark size={40} />
          <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em]">Your snapshot starts with a short conversation.</h1>
          <p className="m-0 text-[15px] leading-[1.5] text-sub">A few questions, one at a time. Skip anything you like.</p>
          <ButtonLink href={profile.situation ? "/start/chat" : "/start"} block>
            Start the conversation
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  const setList = (key: ListKey, items: string[]) => updateProfile({ [key]: items } as Partial<Profile>);
  const experienceLine = profile.yearsExperience
    ? /year|month/i.test(profile.yearsExperience)
      ? `${profile.yearsExperience} of experience`
      : profile.yearsExperience
    : "";

  return (
    <Screen label="Career snapshot">
      <PageHeader
        title="Career snapshot"
        backHref="/start/chat"
        backLabel="Back to conversation"
        right={
          <button
            type="button"
            aria-pressed={editing}
            onClick={() => setEditing(!editing)}
            className={cn(
              "h-10 rounded-xl px-4 text-[14px] font-semibold",
              editing ? "bg-navy text-white" : "bg-muted text-navy",
            )}
          >
            {editing ? "Done" : "Edit"}
          </button>
        }
      />
      <ScrollBody className="px-6 pt-2.5 pb-6">
        <h1 className="m-0 font-display text-[27px] leading-[1.15] font-extrabold tracking-[-0.025em]">Here&apos;s what I understand about your career.</h1>
        <p className="mt-2.5 mb-0 text-[14px] leading-[1.5] text-sub">
          {editing
            ? "Change anything that isn't right. I'll use your version from now on."
            : "From what you told me. If I got something wrong, tap Edit."}
        </p>

        <Section title="Your current situation">
          {editing ? (
            <div className="flex flex-col gap-2.5">
              <div className="flex gap-2">
                <Field label="Role" value={profile.role} onChange={(v) => updateProfile({ role: v })} className="flex-[2]" />
                <Field label="Experience" value={profile.yearsExperience} onChange={(v) => updateProfile({ yearsExperience: v })} className="flex-1" />
              </div>
              <div className="flex gap-2">
                <Field label="Industry" value={profile.industry} onChange={(v) => updateProfile({ industry: v })} className="flex-1" placeholder="e.g. E-commerce" />
                <Field label="Your name (optional)" value={profile.name} onChange={(v) => updateProfile({ name: v })} className="flex-1" />
              </div>
              <Field label="Day to day" value={profile.dayToDay} onChange={(v) => updateProfile({ dayToDay: v })} multiline />
            </div>
          ) : (
            <>
              {profile.role ? (
                <p className="m-0 font-display text-[22px] font-bold text-navy">{profile.role}</p>
              ) : (
                <p className="m-0 text-[15px] text-sub">You haven&apos;t told me your role yet.</p>
              )}
              {(experienceLine || profile.industry) && (
                <p className="mt-0.5 mb-2 text-[14px] text-sub">{[experienceLine, profile.industry].filter(Boolean).join(" · ")}</p>
              )}
              {profile.dayToDay && <p className="m-0 text-[15px] leading-[1.55]">Day to day: {lowerFirst(profile.dayToDay)}</p>}
              {hoursConfirmed && <p className="mt-2 mb-0 text-[14px] text-sub">Time for learning: about {hours === 3 ? "2–3" : hours === 8 ? "8+" : hours} hrs a week</p>}
            </>
          )}
        </Section>

        <ListSection title="What seems to be holding you back" items={profile.blockers} editing={editing} onChange={(x) => setList("blockers", x)} variant="bullets" addLabel="Add something that's holding you back" />
        <ListSection title="What you want" items={profile.wants} editing={editing} onChange={(x) => setList("wants", x)} variant="grid" addLabel="Add something you want" />
        <ListSection title="What you enjoy" items={profile.enjoys} editing={editing} onChange={(x) => setList("enjoys", x)} variant="bullets" addLabel="Add something you enjoy" />
        <ListSection
          title="Directions you're curious about"
          items={profile.interests}
          editing={editing}
          onChange={(x) => setList("interests", x)}
          variant="chips"
          addLabel="Add a direction"
        />

        <Section title="Skills you have" aside="Self-reported">
          {reported.length === 0 && !editing && <p className="m-0 text-[14px] text-sub">You haven&apos;t mentioned any yet. Tap Edit to add the tools you use.</p>}
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {reported.map((k) => (
              <li key={k.id} className="inline-flex items-center gap-1.5 rounded-full bg-info-soft px-3 py-2 text-[14px] font-medium text-navy">
                {k.name}
                {editing && (
                  <button type="button" aria-label={`Remove ${k.name}`} onClick={() => removeSkill(k.id)} className="-my-2 -mr-2 flex h-9 w-9 items-center justify-center rounded-full text-navy">
                    <CloseIcon size={12} strokeWidth={2.6} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {editing && <AddForm label="Add a skill" placeholder="Add a skill, e.g. Python" onAdd={addSkill} />}
          <p className="mt-2.5 mb-0 text-[13px] leading-[1.5] text-sub">These are from what you told me, not a test. Projects will show what you can really do.</p>
        </Section>

        <section aria-label="Coach insight" className="mt-7 flex flex-col gap-2.5 rounded-[20px] bg-navy p-[18px] text-white">
          <div className="caps flex items-center gap-2 text-[12px] text-on-navy-accent">
            <CoachMark size={22} inverse />
            What I think
          </div>
          <p className="m-0 font-display text-[17px] leading-[1.45] font-semibold">{coachRead(profile, skills)}</p>
          <p className="m-0 text-[13px] text-on-navy">My read, not a fact. Tell me if it&apos;s off.</p>
        </section>
      </ScrollBody>
      <StickyFooter>
        <ButtonLink href="/explore" block>
          Explore career paths
        </ButtonLink>
        <Button variant="text" size="md" block onClick={() => setSheet(true)}>
          Talk about this
        </Button>
      </StickyFooter>
      <CoachSheet
        open={sheet}
        onClose={() => setSheet(false)}
        context="snapshot"
        topic="your career snapshot"
        greeting="Happy to talk this through. Did anything in the snapshot feel off, or is there a part you'd like to dig into?"
        withComposer
        composerPlaceholder="Ask about your snapshot..."
      />
    </Screen>
  );
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="mt-[26px]">
      <div className="mb-2.5 flex items-baseline justify-between">
        <h2 className="caps m-0 text-[12px] text-sub">{title}</h2>
        {aside && <span className="text-[12px] text-sub">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function ListSection({
  title,
  items,
  editing,
  onChange,
  variant,
  addLabel,
}: {
  title: string;
  items: string[];
  editing: boolean;
  onChange: (items: string[]) => void;
  variant: "bullets" | "grid" | "chips";
  addLabel: string;
}) {
  if (!items.length && !editing) return null;
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const removeBtn = (t: string, i: number) =>
    editing && (
      <button type="button" aria-label={`Remove ${t}`} onClick={() => remove(i)} className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-muted text-sub">
        <CloseIcon size={14} strokeWidth={2.4} />
      </button>
    );
  return (
    <Section title={title}>
      {variant === "bullets" && (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {items.map((t, i) => (
            <li key={t} className="flex items-center gap-2.5 text-[15px] leading-[1.45]">
              <span aria-hidden="true" className="h-1.5 w-1.5 flex-none rounded-full bg-clay" />
              <span className="flex-1">{t}</span>
              {removeBtn(t, i)}
            </li>
          ))}
        </ul>
      )}
      {variant === "grid" && (
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
          {items.map((t, i) => (
            <li key={t} className="relative flex min-h-11 items-start rounded-[14px] bg-surface px-3.5 py-3 text-[14px] leading-[1.35] font-medium">
              <span className={cn("flex-1", editing && "pr-8")}>{t}</span>
              {editing && <span className="absolute top-1 right-1">{removeBtn(t, i)}</span>}
            </li>
          ))}
        </ul>
      )}
      {variant === "chips" && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {items.map((t, i) => (
            <li key={t} className="inline-flex items-center gap-1 rounded-full border border-dashed border-line-dashed py-1.5 pr-1.5 pl-3 text-[14px]">
              {t}
              {editing ? removeBtn(t, i) : <span className="w-1.5" />}
            </li>
          ))}
        </ul>
      )}
      {editing && <AddForm label={addLabel} placeholder={addLabel} onAdd={(v) => onChange([...items, v])} />}
    </Section>
  );
}

function Field({
  label,
  value,
  onChange,
  className,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
  placeholder?: string;
  multiline?: boolean;
}) {
  const id = useId();
  const cls = "w-full rounded-xl border border-line-strong bg-surface px-3 text-[15px]";
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className="text-[12px] text-sub">
        {label}
      </label>
      {multiline ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={2} className={cn(cls, "py-2.5 leading-[1.45]")} />
      ) : (
        <input id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(cls, "h-11")} />
      )}
    </div>
  );
}

function AddForm({ label, placeholder, onAdd }: { label: string; placeholder: string; onAdd: (v: string) => void }) {
  const id = useId();
  const [v, setV] = useState("");
  return (
    <form
      className="mt-2.5 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const t = v.trim();
        if (!t) return;
        onAdd(t);
        setV("");
      }}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input id={id} value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} className="h-11 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface px-3 text-[15px]" />
      <button type="submit" className="h-11 rounded-xl bg-navy px-4 font-semibold text-white">
        Add
      </button>
    </form>
  );
}
