"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { SECTION_ROUTES, sectionFor, type Section } from "@/lib/navigation";
import { useAppStore } from "@/store";
import { projectsByStatus, totalWeeks } from "@/domain/selectors";
import { CoachMark, Wordmark } from "@/components/ui/CoachMark";
import { Avatar } from "@/components/ui/Avatar";
import { NAV_ITEMS } from "./MobileTabBar";

/** Desktop left rail (prototype 19): nav with live hints, recent conversations, user. */
export function DesktopSidebar() {
  const active = sectionFor(usePathname());
  const weeks = useAppStore((s) => totalWeeks(s));
  const activeCount = useAppStore((s) => projectsByStatus(s, "active").length);
  const threads = useAppStore((s) => s.threads);
  const profile = useAppStore((s) => s.profile);
  const setPanelOpen = useAppStore((s) => s.setPanelOpen);

  const hints: Record<Section, string> = {
    coach: "Goal & this week",
    plan: weeks ? `${weeks}-week roadmap` : "No roadmap yet",
    projects: activeCount ? `${activeCount} active` : "Practise on real data",
    career: "Profile & assets",
  };

  const recent = Object.values(threads)
    .filter((t) => t.key !== "home" && t.messages.some((m) => m.role === "user"))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return (
    <aside className="sticky top-0 flex h-dvh w-[232px] flex-none flex-col gap-[22px] overflow-y-auto bg-muted px-3.5 py-5">
      <Link href="/coach" className="flex items-center gap-[9px] px-2 no-underline" aria-label="CareerAI home">
        <CoachMark size={28} />
        <Wordmark size={18} />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {NAV_ITEMS.map(({ section, label }) => {
          const on = active === section;
          return (
            <Link
              key={section}
              href={SECTION_ROUTES[section]}
              onClick={() => setPanelOpen(true)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-start gap-px rounded-xl px-3 py-[9px] text-[15px] no-underline",
                on ? "bg-surface font-semibold text-navy shadow-[0_1px_2px_rgba(32,43,54,.06)] hover:text-navy" : "font-medium text-ink hover:bg-black/[.03] hover:text-ink",
              )}
            >
              {label}
              <span className="text-[12px] font-normal text-sub">{hints[section]}</span>
            </Link>
          );
        })}
      </nav>
      {recent.length > 0 && (
        <div>
          <h2 className="caps mx-2.5 mb-1.5 text-[11.5px] text-sub">Recent conversations</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {recent.map((t) => (
              <li key={t.key} className="truncate rounded-[10px] px-2.5 py-[9px] text-[14px] text-ink-2">
                {t.title}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Link href="/career" className="mt-auto flex items-center gap-2.5 rounded-xl p-2 text-ink no-underline hover:bg-black/[.03] hover:text-ink">
        <Avatar name={profile.name} />
        <span className="flex flex-col">
          <span className="text-[14px] font-semibold">{profile.name || "Your profile"}</span>
          {profile.role && <span className="text-[12.5px] text-sub">{profile.role}</span>}
        </span>
      </Link>
    </aside>
  );
}
