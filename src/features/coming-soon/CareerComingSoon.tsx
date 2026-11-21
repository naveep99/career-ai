"use client";

import { useAppStore } from "@/store";
import { getPath } from "@/data/paths";
import { ComingSoonScreen, CareerPreview, GrowthIcon } from "./ComingSoon";

/** Prototype 17 — My Career, shown as a planned section. */
export function CareerComingSoon() {
  const pathId = useAppStore((s) => s.goal?.pathId);
  const projectId = (pathId && getPath(pathId)?.projectId) || "onboarding-funnel";
  return (
    <ComingSoonScreen
      label="My Career"
      pageTitle="My Career"
      accent="good"
      icon={<GrowthIcon />}
      title="Your career, taking shape."
      description="See how your skills, experience and learning are shaping the career you're building."
      preview={<CareerPreview />}
      previewCaption="Illustration of a future skill profile: example skills shown at levels from reported to demonstrated. Not your data."
      features={[
        { title: "Skills that grow with evidence", text: "Each skill shown as what you've told us, practised, or shown in reviewed work, so progress is honest." },
        { title: "Your work, in one place", text: "Completed practice, projects and AI reviews gathered as evidence of what you can do." },
        { title: "A clear direction", text: "Where you are today, the role you're working towards, and what's left between the two." },
      ]}
      links={[
        { href: "/plan", label: "Your roadmap", note: "Milestones and this week's tasks" },
        { href: "/projects", label: "Your projects", note: "Practice through real projects" },
        { href: "/review/weekly", label: "Weekly review", note: "Coming soon" },
        { href: `/career/assets/${projectId}`, label: "Career assets", note: "Coming soon" },
      ]}
    />
  );
}
