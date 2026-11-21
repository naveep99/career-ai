"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { cn } from "@/lib/cn";
import { SECTION_ROUTES, sectionFor, type Section } from "@/lib/navigation";
import { CareerNavIcon, CoachNavIcon, PlanNavIcon, ProjectsNavIcon } from "@/components/icons";

export const NAV_ITEMS: { section: Section; label: string; Icon: ComponentType<{ size?: number }> }[] = [
  { section: "coach", label: "Coach", Icon: CoachNavIcon },
  { section: "plan", label: "My Plan", Icon: PlanNavIcon },
  { section: "projects", label: "Projects", Icon: ProjectsNavIcon },
  { section: "career", label: "My Career", Icon: CareerNavIcon },
];

/** Bottom tab bar (prototype 09, 10, 13, 17). */
export function MobileTabBar() {
  const active = sectionFor(usePathname());
  return (
    <nav
      aria-label="Main"
      className="grid flex-none grid-cols-4 border-t border-line bg-surface px-1.5 pt-1.5 pb-[max(20px,env(safe-area-inset-bottom))]"
    >
      {NAV_ITEMS.map(({ section, label, Icon }) => {
        const on = active === section;
        return (
          <Link
            key={section}
            href={SECTION_ROUTES[section]}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex min-h-11 flex-col items-center gap-[3px] py-1.5 text-[11.5px] no-underline",
              on ? "font-semibold text-navy hover:text-navy" : "font-medium text-sub hover:text-ink",
            )}
          >
            <span className={cn("flex rounded-full px-4 py-1", on ? "bg-clay-tint" : "bg-transparent")}>
              <Icon size={22} />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
