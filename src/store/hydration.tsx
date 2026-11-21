"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useAppStore } from "./index";

function subscribe(cb: () => void) {
  return useAppStore.persist.onFinishHydration(cb);
}

/** True once persisted state has been loaded from localStorage on the client. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => useAppStore.persist.hasHydrated(),
    () => false,
  );
}

/** Mount once at the root: loads persisted state after first paint. */
export function StoreHydration() {
  useEffect(() => {
    if (!useAppStore.persist.hasHydrated()) void useAppStore.persist.rehydrate();
  }, []);
  return null;
}

/**
 * Keeps store-driven UI invisible until persisted state has loaded, so seed data never flashes.
 *
 * Children are always rendered (Next.js validates every page segment during prerendering).
 * There is no hydration mismatch: rehydration runs in an effect after React hydrates.
 * Note: child effects run before rehydration on first mount, so screens must not
 * mutate the store from a mount effect without checking useHydrated().
 */
export function HydrationGate({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  return (
    <div className={hydrated ? "contents" : "invisible contents"} aria-busy={hydrated ? undefined : true}>
      {children}
    </div>
  );
}
