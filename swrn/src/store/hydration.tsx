"use client";

import { useEffect } from "react";
import { useBag } from "./bag";
import { useWishlist } from "./wishlist";
import { useRecent } from "./recent";

/** Rehydrates persisted stores after the first render so server and client markup always match. */
export function StoreHydration() {
  useEffect(() => {
    useBag.persist.rehydrate();
    useWishlist.persist.rehydrate();
    useRecent.persist.rehydrate();
    // Keep tabs in sync: a bag changed in another tab updates this one.
    const onStorage = (e: StorageEvent) => {
      if (e.key === "swrn-bag") useBag.persist.rehydrate();
      if (e.key === "swrn-wishlist") useWishlist.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
