"use client";

import { create } from "zustand";

type Panel = "search" | "menu" | null;

type UIState = {
  panel: Panel;
  setPanel: (p: Panel) => void;
  toast?: { id: number; text: string };
  notify: (text: string) => void;
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUI = create<UIState>((set) => ({
  panel: null,
  setPanel: (panel) => set({ panel }),
  notify: (text) => {
    clearTimeout(toastTimer);
    set({ toast: { id: Date.now(), text } });
    toastTimer = setTimeout(() => set({ toast: undefined }), 2600);
  },
}));
