import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenFallback } from "@/components/layout/ScreenFallback";
import { MilestoneScreen } from "@/features/milestones/MilestoneScreen";
import { allPhaseTemplates, findMilestone } from "@/data/paths";

export function generateStaticParams() {
  return allPhaseTemplates().flatMap((p) => p.milestones.map((m) => ({ id: m.id })));
}

export default function Page(props: PageProps<"/plan/milestones/[id]">) {
  return (
    <Suspense fallback={<ScreenFallback />}>
      <Content params={props.params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/plan/milestones/[id]">["params"] }) {
  const { id } = await params;
  if (!findMilestone(id)) notFound();
  return <MilestoneScreen milestoneId={id} />;
}
