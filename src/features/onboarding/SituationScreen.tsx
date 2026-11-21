"use client";

import { useRouter } from "next/navigation";
import type { SituationId } from "@/domain/types";
import { useAppStore } from "@/store";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { RadioCard } from "@/components/ui/Choice";
import { Button } from "@/components/ui/Button";
import { CoachMark } from "@/components/ui/CoachMark";

export const SITUATIONS: { id: SituationId; title: string; desc: string; hint: string }[] = [
  { id: "new", title: "I'm new to working", desc: "I'm figuring out how to grow in my first job.", hint: "We'll start with your role and what good looks like there." },
  { id: "stuck", title: "I'm feeling stuck", desc: "My work isn't helping me grow and I don't know what to do next.", hint: "Let's talk about what's going on. Just a few questions, one at a time." },
  { id: "explore", title: "I'm exploring career options", desc: "I want to figure out what direction I should take.", hint: "We'll look at your strengths first, then the options." },
  { id: "goal", title: "I know what I want to become", desc: "I need a roadmap to reach my target role.", hint: "Tell me the role. I'll help you work out how to get there." },
  { id: "switch", title: "I'm preparing for a job switch", desc: "I want to move to a better role or company.", hint: "We'll start with where you are and what you're aiming for." },
  { id: "talk", title: "I just want to talk", desc: "I have something on my mind about my career.", hint: "Your coach is ready. No agenda, just talk." },
];

/** Prototype 02. The choice is saved immediately and drives the next conversation. */
export function SituationScreen() {
  const router = useRouter();
  const picked = useAppStore((s) => s.profile.situation);
  const choose = useAppStore((s) => s.chooseSituation);
  const startOnboarding = useAppStore((s) => s.startOnboarding);
  const current = SITUATIONS.find((s) => s.id === picked);

  const go = () => {
    if (!picked) return;
    if (picked === "talk") {
      router.push("/coach");
      return;
    }
    startOnboarding();
    router.push("/start/chat");
  };

  return (
    <Screen label="Career situation">
      <PageHeader backHref="/" title={<CoachMark size={28} />} className="pt-3" />
      <ScrollBody className="px-6 pt-3 pb-4">
        <h1 className="m-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">
          Where are you in your career right now?
        </h1>
        <p className="mt-2.5 mb-[22px] text-[15px] leading-[1.5] text-sub">There&apos;s no right or wrong answer. We&apos;ll start from wherever you are.</p>
        <div role="radiogroup" aria-label="Your career situation" className="flex flex-col gap-2.5">
          {SITUATIONS.map((o) => (
            <RadioCard key={o.id} title={o.title} description={o.desc} selected={picked === o.id} onSelect={() => choose(o.id)} />
          ))}
        </div>
      </ScrollBody>
      <StickyFooter className="gap-0">
        <p className="m-0 mb-2.5 text-center text-[13px] text-sub" aria-live="polite">
          {current ? current.hint : "Pick the one that feels closest. You can change it later."}
        </p>
        <Button block disabled={!picked} onClick={go}>
          {picked === "talk" ? "Talk to my coach" : "Continue"}
        </Button>
      </StickyFooter>
    </Screen>
  );
}
