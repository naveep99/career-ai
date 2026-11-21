import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenFallback } from "@/components/layout/ScreenFallback";
import { PracticeSetScreen } from "@/features/practice/PracticeSetScreen";
import { PRACTICE_SETS, getPracticeSet } from "@/data/practice";

export function generateStaticParams() {
  return PRACTICE_SETS.map((x) => ({ setId: x.id }));
}

export default function Page(props: PageProps<"/practice/[setId]">) {
  return (
    <Suspense fallback={<ScreenFallback />}>
      <Content params={props.params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/practice/[setId]">["params"] }) {
  const { setId } = await params;
  const set = getPracticeSet(setId);
  if (!set) notFound();
  return <PracticeSetScreen set={set} />;
}
