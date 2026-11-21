"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";

/** Count of in-app route changes this session; >1 means router.back() stays inside the app. */
let inAppNavigations = 0;
let lastPathname: string | null = null;

/** Mount once at the root. Counts distinct route changes (safe under StrictMode's double effects). */
export function NavigationTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === lastPathname) return;
    lastPathname = pathname;
    inAppNavigations += 1;
  }, [pathname]);
  return null;
}

/**
 * Back behaviour for detail screens: return to wherever the user came from
 * (e.g. Practice can be opened from Coach, Milestone or Path detail), falling
 * back to the prototype's parent screen on a direct visit.
 */
export function useBack(fallbackHref: string) {
  const router = useRouter();
  return useCallback(() => {
    if (inAppNavigations > 1) router.back();
    else router.push(fallbackHref);
  }, [router, fallbackHref]);
}

export type Section = "coach" | "plan" | "projects" | "career";

export const SECTION_ROUTES: Record<Section, string> = {
  coach: "/coach",
  plan: "/plan",
  projects: "/projects",
  career: "/career",
};

/** Which main section a route belongs to (for nav highlighting and desktop panel). */
export function sectionFor(pathname: string): Section | null {
  if (pathname.startsWith("/coach") || pathname.startsWith("/review/weekly")) return "coach";
  if (pathname.startsWith("/plan") || pathname.startsWith("/practice")) return "plan";
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname.startsWith("/career")) return "career";
  return null;
}

/** Top-level tab routes show the tab bar on mobile and the coach + context panel on desktop. */
export function isTabRoute(pathname: string): boolean {
  return Object.values(SECTION_ROUTES).includes(pathname);
}
