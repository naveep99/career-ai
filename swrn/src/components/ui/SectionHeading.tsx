import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/format";

/** Tracked-capital kicker + Baskerville title with one optional italic phrase (guidelines p.13). */
export function SectionHeading({
  kicker,
  title,
  italic,
  intro,
  action,
  align = "left",
  tone = "dark",
  className,
  as: Tag = "h2",
  id,
}: {
  id?: string;
  kicker?: string;
  title: string;
  italic?: string;
  intro?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn(align === "center" && "flex flex-col items-center")}>
        {kicker && <p className={cn("label", tone === "light" ? "text-champagne" : "text-champagne-ink")}>{kicker}</p>}
        <Tag id={id} className={cn("display mt-4 text-title", tone === "light" ? "text-ivory" : "text-espresso")}>
          {title}
          {italic && (
            <>
              {" "}
              <em>{italic}</em>
            </>
          )}
        </Tag>
        {intro && (
          <div className={cn("mt-5 max-w-xl text-lede", tone === "light" ? "text-ivory/80" : "text-muted")}>{intro}</div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
