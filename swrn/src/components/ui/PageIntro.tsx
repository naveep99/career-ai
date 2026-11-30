import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/format";

export function Breadcrumbs({ items, tone = "dark" }: { items: { label: string; href?: string }[]; tone?: "dark" | "light" }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn("flex flex-wrap items-center gap-2 text-[0.75rem]", tone === "light" ? "text-mist" : "text-muted")}>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {it.href ? (
              <Link href={it.href} className="link-underline hover:text-current">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page">{it.label}</span>
            )}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({
  crumbs,
  kicker,
  title,
  italic,
  intro,
  aside,
}: {
  crumbs: { label: string; href?: string }[];
  kicker?: string;
  title: string;
  italic?: string;
  intro?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="site-container pb-10 pt-8 lg:pb-14 lg:pt-12">
      <Breadcrumbs items={crumbs} />
      <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-gutter">
        <Reveal className="lg:col-span-7">
          {kicker && <p className="label text-champagne-ink">{kicker}</p>}
          <h1 className="display mt-4 text-title">
            {title}
            {italic && (
              <>
                {" "}
                <em>{italic}</em>
              </>
            )}
          </h1>
          {intro && <div className="mt-5 max-w-xl text-lede text-muted">{intro}</div>}
        </Reveal>
        {aside && <div className="lg:col-span-4 lg:col-start-9">{aside}</div>}
      </div>
    </section>
  );
}
