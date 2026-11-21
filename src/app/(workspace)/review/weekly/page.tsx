import { ComingSoonScreen, ReflectIcon, WeeklyReviewPreview } from "@/features/coming-soon/ComingSoon";

/** Prototype 16 — Weekly review, shown as a planned section. */
export default function Page() {
  return (
    <ComingSoonScreen
      label="Weekly review"
      header={{ title: "Weekly review", backHref: "/coach", backLabel: "Close weekly review", close: true }}
      accent="info"
      icon={<ReflectIcon />}
      title="Look back on your week."
      description="Reflect on your progress, understand what you've learned, and decide what to focus on next."
      preview={<WeeklyReviewPreview />}
      previewCaption="Illustration of a future weekly summary: milestones, practice, project steps and challenges, with next week's focus. Not your data."
      features={[
        { title: "A summary of your week", text: "The milestones, practice and project steps you completed, gathered for you." },
        { title: "What you learned, and what was hard", text: "A short reflection with your coach on what clicked and where you got stuck." },
        { title: "Next week's focus", text: "A few clear priorities, with your pace adjusted if the week didn't go to plan." },
      ]}
      links={[
        { href: "/plan", label: "Continue my roadmap", note: "This week's tasks and milestones" },
        { href: "/coach", label: "Talk to my coach", note: "Reflect on your week together" },
      ]}
    />
  );
}
