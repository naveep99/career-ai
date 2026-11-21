"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/store";
import { AiModeNote } from "@/components/chat/AiModeNote";
import { MessageList } from "@/components/chat/MessageList";
import { SuggestionChips } from "@/components/chat/SuggestionChips";
import { Composer } from "@/components/chat/Composer";
import { useCoachThread } from "@/components/chat/useCoachThread";
import { PanelIcon } from "@/components/icons";

/** Desktop centre column (prototype 19): the persistent coach conversation. */
export function DesktopCoach() {
  const { messages, typing, chips, send, decide, retry } = useCoachThread("home");
  const panelOpen = useAppStore((s) => s.ui.panelOpen);
  const setPanelOpen = useAppStore((s) => s.setPanelOpen);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing]);

  return (
    <div className="flex h-dvh min-w-0 flex-1 flex-col bg-canvas">
      <header className="flex flex-none items-center justify-between gap-3 border-b border-line px-7 py-4">
        <div className="flex flex-col">
          <h1 className="m-0 font-display text-[20px] font-extrabold tracking-[-0.02em]">Coach</h1>
          <span className="text-[13px] text-sub">Knows your goal, plan and active project</span>
        </div>
        <button
          type="button"
          aria-expanded={panelOpen}
          aria-controls="context-panel"
          onClick={() => setPanelOpen(!panelOpen)}
          className="flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy hover:bg-muted-2"
        >
          <PanelIcon size={16} />
          {panelOpen ? "Hide panel" : "Show context"}
        </button>
      </header>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-7 pt-7 pb-3">
        <div className="mx-auto flex max-w-[720px] flex-col gap-2.5">
          <div className="mb-1.5 flex items-center gap-2.5 text-[12px] text-sub" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            Today
            <span className="h-px flex-1 bg-line" />
          </div>
          <AiModeNote />
          <MessageList messages={messages} typing={typing} onDecide={decide} onRetry={retry} density="desktop" />
        </div>
      </div>
      <div className="flex-none px-7 pt-2 pb-6">
        <div className="mx-auto flex max-w-[720px] flex-col gap-2.5">
          <SuggestionChips chips={chips} onPick={send} />
          <Composer onSend={send} disabled={typing} />
        </div>
      </div>
    </div>
  );
}
