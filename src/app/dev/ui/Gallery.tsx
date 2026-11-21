"use client";

import { useState, type ReactNode } from "react";
import { Button, ButtonLink, IconButton } from "@/components/ui/Button";
import { CheckRow, Chip, RadioCard, SegmentedControl } from "@/components/ui/Choice";
import { ProgressBar, ProgressSegments, Timeline } from "@/components/ui/Progress";
import { LevelBadge, SkillChip, Tag } from "@/components/ui/Badges";
import { Card } from "@/components/ui/Card";
import { Disclosure } from "@/components/ui/Disclosure";
import { Skeleton } from "@/components/ui/Skeleton";
import { CoachMark, Wordmark } from "@/components/ui/CoachMark";
import { MessageList } from "@/components/chat/MessageList";
import { SuggestionChips } from "@/components/chat/SuggestionChips";
import { Composer } from "@/components/chat/Composer";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { useCoachThread } from "@/components/chat/useCoachThread";
import { CloseIcon } from "@/components/icons";
import { useAppStore } from "@/store";
import { Toaster } from "@/components/ui/Toaster";
import type { HoursPerWeek } from "@/domain/types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-line px-6 py-6">
      <h2 className="caps m-0 text-sub">{title}</h2>
      {children}
    </section>
  );
}

export function Gallery() {
  const [radio, setRadio] = useState("a");
  const [hours, setHours] = useState<HoursPerWeek>(5);
  const [chip, setChip] = useState(false);
  const [checks, setChecks] = useState([true, false]);
  const [sheet, setSheet] = useState(false);
  const showToast = useAppStore((s) => s.showToast);
  const chat = useCoachThread("milestone:dev-gallery", {
    title: "Gallery",
    greeting: "Hi! This is a sample coach thread. Try sending a message.",
  });

  return (
    <div className="pb-24">
      <header className="flex items-center gap-2.5 px-6 pt-6">
        <CoachMark size={28} />
        <Wordmark />
        <span className="ml-auto text-[13px] text-sub">UI gallery</span>
      </header>

      <Section title="Typography">
        <h1 className="m-0 font-display text-[34px] leading-[1.08] font-extrabold tracking-[-0.03em]">
          Your career is a journey. <span className="text-clay-ink">You don&apos;t have to figure it out alone.</span>
        </h1>
        <p className="m-0 text-[16px] leading-[1.5] text-sub">Body copy in Inter, secondary colour.</p>
        <p className="m-0 text-[13px] text-faint">Tertiary text (#656B75, AA on canvas).</p>
      </Section>

      <Section title="Buttons">
        <Button block>Primary</Button>
        <Button block disabled>
          Disabled
        </Button>
        <ButtonLink href="/coach" variant="outline" size="md" block>
          Outline link
        </ButtonLink>
        <Button variant="text" size="md" block>
          Text button
        </Button>
        <div className="flex gap-2">
          <Button size="sm">Small</Button>
          <IconButton label="Close" tone="muted">
            <CloseIcon size={16} />
          </IconButton>
        </div>
      </Section>

      <Section title="Choices">
        <div role="radiogroup" aria-label="Sample" className="flex flex-col gap-2.5">
          <RadioCard title="I'm feeling stuck" description="My work isn't helping me grow." selected={radio === "a"} onSelect={() => setRadio("a")} />
          <RadioCard title="I'm exploring career options" description="I want to figure out a direction." selected={radio === "b"} onSelect={() => setRadio("b")} />
        </div>
        <SegmentedControl
          label="Hours per week"
          options={[3, 5, 8].map((h) => ({ value: h as HoursPerWeek, label: `${h} hrs` }))}
          value={hours}
          onChange={setHours}
        />
        <div className="flex flex-wrap gap-2">
          <Chip selected={chip} onClick={() => setChip(!chip)}>
            Activation
          </Chip>
          <Chip onClick={() => {}}>Retention</Chip>
        </div>
        {checks.map((c, i) => (
          <CheckRow key={i} checked={c} onToggle={() => setChecks(checks.map((x, j) => (j === i ? !x : x)))} meta="25 min">
            Complete one practice exercise
          </CheckRow>
        ))}
        <Card tone="navy" className="rounded-[20px]">
          <CheckRow tone="dark" checked={checks[0]} onToggle={() => setChecks([!checks[0], checks[1]])} meta="2 hrs">
            Learn product metrics
          </CheckRow>
          <ProgressBar tone="dark" value={checks.filter(Boolean).length / 2} label="Week progress" className="mt-2" />
        </Card>
      </Section>

      <Section title="Progress">
        <ProgressSegments count={8} current={1} label="Week 2 of 8" />
        <ProgressBar value={3 / 8} label="3 of 8 steps done" />
        <Timeline
          items={[
            { key: "1", state: "done", content: <span className="text-[14px]">Chose Product Analyst</span> },
            { key: "2", state: "current", content: <span className="text-[14px]">Halfway through your project</span> },
            { key: "3", state: "upcoming", content: <span className="text-[14px]">Make the move</span> },
          ]}
        />
      </Section>

      <Section title="Badges & cards">
        <div className="flex flex-wrap gap-2">
          <Tag tone="clay">Strongest fit</Tag>
          <Tag tone="info">Closest to now</Tag>
          <Tag tone="muted">Longer stretch</Tag>
        </div>
        <div className="flex flex-wrap gap-2">
          <LevelBadge level="strong" />
          <LevelBadge level="developing" />
          <LevelBadge level="needs_practice" />
        </div>
        <div className="flex flex-wrap gap-2">
          <SkillChip>SQL fundamentals</SkillChip>
          <SkillChip dashed>Cohort analysis</SkillChip>
        </div>
        <Card>Surface card</Card>
        <Card tone="dashed">Dashed empty state</Card>
        <Disclosure summary={<span className="font-semibold">Prefer something else?</span>} buttonClassName="min-h-11">
          <p className="m-0 text-[14px] text-sub">Disclosure content.</p>
        </Disclosure>
        <Skeleton className="h-16" />
      </Section>

      <Section title="Chat">
        <MessageList messages={chat.messages} typing={chat.typing} />
        <SuggestionChips chips={["Explain activation simply", "Activation vs engagement?"]} onPick={chat.send} variant="reply" />
        <Composer onSend={chat.send} disabled={chat.typing} />
        <Button variant="outline" size="md" onClick={() => setSheet(true)}>
          Open coach sheet
        </Button>
        <Button variant="outline" size="md" onClick={() => showToast("Plan updated: 8 weeks at 5 hrs a week.")}>
          Show toast
        </Button>
      </Section>

      <Toaster bottomOffset={24} />
      <CoachSheet
        open={sheet}
        onClose={() => setSheet(false)}
        context="milestone:dev-gallery-sheet"
        topic="Product metrics fundamentals"
        greeting="Hi! What would help?"
        withComposer
        composerPlaceholder="Ask about this milestone..."
      />
    </div>
  );
}
