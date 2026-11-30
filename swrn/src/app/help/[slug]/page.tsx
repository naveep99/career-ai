import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/motion/Reveal";
import { getHelpPage, helpPages } from "@/content/help";
import { cn } from "@/lib/format";

export function generateStaticParams() {
  return helpPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getHelpPage(slug);
  if (!page) return {};
  return { title: page.title, description: page.intro, alternates: { canonical: `/help/${page.slug}` } };
}

export default async function HelpPage({ params }: PageProps<"/help/[slug]">) {
  const { slug } = await params;
  const page = getHelpPage(slug);
  if (!page) notFound();

  return (
    <div className="site-container pb-24 pt-8 lg:pb-32 lg:pt-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Help" }, { label: page.title }]} />
      <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-gutter">
        <nav aria-label="Help topics" className="order-2 lg:order-1 lg:col-span-3">
          <p className="label mb-4 text-muted">Help</p>
          <ul className="space-y-2.5 text-small">
            {helpPages.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/help/${p.slug}`}
                  className={cn("link-underline", p.slug === page.slug ? "text-espresso" : "text-muted")}
                  aria-current={p.slug === page.slug ? "page" : undefined}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="order-1 lg:order-2 lg:col-span-7 lg:col-start-5">
          <Reveal>
            <h1 className="display text-title">{page.title}</h1>
            <p className="mt-5 max-w-xl text-lede text-muted">{page.intro}</p>
          </Reveal>
          {page.pending && (
            <p className="mt-8 border-l border-champagne bg-ivory-light px-5 py-4 text-[0.8125rem] text-muted" role="note">
              Draft: {page.pending}
            </p>
          )}
          <div className="mt-12 divide-y divide-line-soft border-y border-line-soft">
            {page.sections.map((s) => (
              <section key={s.heading} className="py-8">
                <h2 className="display text-[1.5rem] leading-snug">{s.heading}</h2>
                <div className="mt-3 max-w-2xl space-y-3 text-body text-muted">
                  {s.body.map((b) => (
                    <p key={b}>{b}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
