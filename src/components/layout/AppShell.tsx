"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store";
import { isTabRoute, sectionFor } from "@/lib/navigation";
import { useIsDesktop } from "@/lib/useMediaQuery";
import { Toaster } from "@/components/ui/Toaster";
import { MobileTabBar } from "./MobileTabBar";
import { DesktopSidebar } from "./DesktopSidebar";
import { ContextPanel } from "./ContextPanel";
import { DesktopCoach } from "./DesktopCoach";
import { PanelIcon } from "@/components/icons";

/**
 * Workspace shell.
 *
 * Mobile (<1024px): the page fills a 480px-max column; the four top-level
 * sections show the bottom tab bar, detail screens don't (as in the prototype).
 *
 * Desktop (≥1024px, prototype 19): sidebar · coach chat · collapsible context panel.
 * The four sections keep the chat central and switch the panel; detail screens
 * (milestone, practice, project workspace…) open in the centre column instead.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const desktop = useIsDesktop();
  const panelOpen = useAppStore((s) => s.ui.panelOpen);
  const setPanelOpen = useAppStore((s) => s.setPanelOpen);
  // Practice and project screens keep a contextual panel on desktop.
  const practiceMatch = pathname.match(/^\/practice(?:\/([^/]+))?$/);
  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/);
  const detailPanel = practiceMatch
    ? { view: "practice" as const, refId: practiceMatch[1] }
    : projectMatch
      ? { view: "project" as const, refId: projectMatch[1] }
      : null;
  const tab = isTabRoute(pathname);
  const section = sectionFor(pathname) ?? "coach";

  if (desktop) {
    return (
      <div className="flex min-h-dvh bg-canvas">
        <DesktopSidebar />
        <main className="flex min-w-0 flex-1">
          {tab ? (
            <>
              <DesktopCoach />
              {panelOpen && (
                <div id="context-panel" className="contents">
                  <ContextPanel view={section} />
                </div>
              )}
            </>
          ) : (
            <>
              <div className="relative mx-auto h-dvh w-full max-w-[560px] border-x border-line">{children}</div>
              {detailPanel && (
                <>
                  {panelOpen && (
                    <div id="context-panel" className="contents">
                      <ContextPanel view={detailPanel.view} refId={detailPanel.refId} />
                    </div>
                  )}
                  <button
                    type="button"
                    aria-expanded={panelOpen}
                    aria-controls="context-panel"
                    onClick={() => setPanelOpen(!panelOpen)}
                    className="fixed top-4 right-4 z-30 flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy shadow-seg hover:bg-muted-2"
                  >
                    <PanelIcon size={16} />
                    {panelOpen ? "Hide panel" : "Show context"}
                  </button>
                </>
              )}
            </>
          )}
        </main>
        <Toaster bottomOffset={24} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[480px] flex-col bg-canvas">
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      {tab && <MobileTabBar />}
      <Toaster bottomOffset={tab ? 96 : 24} />
    </div>
  );
}
