"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "@/store";
import { goalPathName } from "@/domain/selectors";
import { Button } from "@/components/ui/Button";
import { CoachMark } from "@/components/ui/CoachMark";

export function DemoControls() {
  const router = useRouter();
  const loadDemo = useAppStore((s) => s.loadDemo);
  const store = useAppStore;
  const resetJourney = useAppStore((s) => s.resetJourney);
  const name = useAppStore((s) => s.profile.name);
  const situation = useAppStore((s) => s.profile.situation);
  const onboarding = useAppStore((s) => s.onboarding.status);
  const goal = useAppStore((s) => goalPathName(s));

  return (
    <div className="flex flex-col gap-4">
      <CoachMark size={36} />
      <h1 className="m-0 font-display text-[26px] font-extrabold tracking-[-0.025em]">Demo & reset</h1>
      <p className="m-0 text-[15px] leading-[1.5] text-sub">Development tools. Not part of the product journey.</p>
      <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-1 rounded-2xl bg-surface p-4 text-[14px]" aria-label="Current state">
        <dt className="text-sub">Name</dt>
        <dd className="m-0">{name || "—"}</dd>
        <dt className="text-sub">Situation</dt>
        <dd className="m-0">{situation ?? "—"}</dd>
        <dt className="text-sub">Onboarding</dt>
        <dd className="m-0">{onboarding}</dd>
        <dt className="text-sub">Goal</dt>
        <dd className="m-0">{goal ?? "—"}</dd>
      </dl>
      <Button
        block
        onClick={() => {
          loadDemo();
          router.push("/coach");
        }}
      >
        Load demo: Aarushi, week 2
      </Button>
      <Button
        variant="outline"
        size="md"
        block
        onClick={() => {
          // Built with the real actions, as if a new user had just finished onboarding.
          const a = store.getState();
          a.resetJourney();
          a.chooseSituation("stuck");
          a.updateProfile({ role: "Data Analyst", yearsExperience: "2 years", dayToDay: "Mostly reporting, data cleaning and manual work" });
          a.addReportedSkill("Reporting");
          a.addReportedSkill("Data cleaning");
          a.confirmGoal("product-analyst");
          store.getState().markRoadmapRevealed();
          router.push("/plan");
        }}
      >
        Load new roadmap: Product Analyst, no SQL yet
      </Button>
      <Button
        variant="outline"
        size="md"
        block
        onClick={() => {
          resetJourney();
          router.push("/");
        }}
      >
        Reset to a new user
      </Button>
    </div>
  );
}
