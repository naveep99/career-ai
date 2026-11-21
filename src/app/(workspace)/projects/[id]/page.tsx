import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenFallback } from "@/components/layout/ScreenFallback";
import { ProjectWorkspace } from "@/features/projects/ProjectWorkspace";
import { PROJECTS, getProject } from "@/data/projects";

export function generateStaticParams() {
  return PROJECTS.map((x) => ({ id: x.id }));
}

export default function Page(props: PageProps<"/projects/[id]">) {
  return (
    <Suspense fallback={<ScreenFallback />}>
      <Content params={props.params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/projects/[id]">["params"] }) {
  const { id } = await params;
  const item = getProject(id);
  if (!item) notFound();
  return <ProjectWorkspace content={item} />;
}
