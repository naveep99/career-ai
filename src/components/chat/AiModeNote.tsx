"use client";

import { useEffect, useState } from "react";
import { aiMode, type AIMode } from "@/services/ai/client";

const TEXT: Partial<Record<AIMode, string>> = {
  mock: "Demo mode: these are scripted replies, not AI.",
  unavailable: "The AI coach isn't connected on this server, so replies won't come through yet.",
};

/** Says plainly when the coach isn't the real AI. Nothing is shown in normal AI mode. */
export function AiModeNote() {
  const [mode, setMode] = useState<AIMode | null>(null);
  useEffect(() => {
    let live = true;
    aiMode().then((m) => live && setMode(m));
    return () => {
      live = false;
    };
  }, []);
  const text = mode ? TEXT[mode] : undefined;
  if (!text) return null;
  return (
    <p role="note" className="m-0 mb-2 self-center rounded-full bg-muted px-3 py-1 text-center text-[12px] text-sub">
      {text}
    </p>
  );
}
