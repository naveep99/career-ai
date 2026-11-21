import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenFallback } from "@/components/layout/ScreenFallback";
import { PathDetailScreen } from "@/features/exploration/PathDetailScreen";
import { CAREER_PATHS, getPath } from "@/data/paths";

export function generateStaticParams() {
  return CAREER_PATHS.map((x) => ({ pathId: x.id }));
}

export default function Page(props: PageProps<"/explore/[pathId]">) {
  return (
    <Suspense fallback={<ScreenFallback />}>
      <Content params={props.params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/explore/[pathId]">["params"] }) {
  const { pathId } = await params;
  if (!getPath(pathId)) notFound();
  return <PathDetailScreen pathId={pathId} />;
}
