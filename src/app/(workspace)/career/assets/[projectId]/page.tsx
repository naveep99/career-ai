import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenFallback } from "@/components/layout/ScreenFallback";
import { AssetsPreview, BriefcaseIcon, ComingSoonScreen } from "@/features/coming-soon/ComingSoon";
import { PROJECTS, getProject } from "@/data/projects";

export function generateStaticParams() {
  return PROJECTS.map((x) => ({ projectId: x.id }));
}

export default function Page(props: PageProps<"/career/assets/[projectId]">) {
  return (
    <Suspense fallback={<ScreenFallback />}>
      <Content params={props.params} />
    </Suspense>
  );
}

/** Prototype 18 — Career assets, shown as a planned section. */
async function Content({ params }: { params: PageProps<"/career/assets/[projectId]">["params"] }) {
  const { projectId } = await params;
  const item = getProject(projectId);
  if (!item) notFound();
  return (
    <ComingSoonScreen
      label="Career assets"
      header={{ title: "Career assets", backHref: "/career", backLabel: "Back to My Career" }}
      accent="clay"
      icon={<BriefcaseIcon />}
      title="Make your work count."
      description="Turn what you learn and build into tangible assets that help you move toward your next opportunity."
      preview={<AssetsPreview source={item.title} />}
      previewCaption={`Illustration of future career assets from a project like "${item.title}": a portfolio case study, an interview story and résumé bullet points. Not your data.`}
      features={[
        { title: "Portfolio case studies", text: "Your finished projects written up as clear case studies: the problem, your analysis and your recommendation." },
        { title: "Interview stories", text: "Real examples from your work, shaped into stories you can tell with confidence." },
        { title: "Résumé content, kept honest", text: "Bullet points built only from what you actually did, with simulated projects always labelled as such." },
      ]}
      links={[
        { href: `/projects/${item.id}`, label: "Continue this project", note: item.title },
        { href: "/projects", label: "All projects", note: "Finished projects become your best material" },
      ]}
    />
  );
}
