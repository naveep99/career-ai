"use client";

import { useEffect, useRef } from "react";
import type { CoachContextKey } from "@/domain/types";
import { Sheet } from "@/components/ui/Sheet";
import { CoachMark } from "@/components/ui/CoachMark";
import { IconButton } from "@/components/ui/Button";
import { CloseIcon } from "@/components/icons";
import { AiModeNote } from "@/components/chat/AiModeNote";
import { MessageList } from "./MessageList";
import { SuggestionChips } from "./SuggestionChips";
import { Composer } from "./Composer";
import { useCoachThread } from "./useCoachThread";

/**
 * Contextual coach in a bottom sheet ("Talking about: …").
 * Prototype screens 04, 06 (chips only) and 11 (chips + composer).
 */
export function CoachSheet({
  open,
  onClose,
  context,
  topic,
  greeting,
  withComposer = false,
  composerPlaceholder,
  height = "min(600px, 85dvh)",
}: {
  open: boolean;
  onClose: () => void;
  context: CoachContextKey;
  /** Shown as "Talking about: {topic}" */
  topic: string;
  greeting: string;
  withComposer?: boolean;
  composerPlaceholder?: string;
  height?: string;
}) {
  const { messages, typing, chips, send, decide, retry } = useCoachThread(context, { title: topic, greeting });
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing, open]);

  return (
    <Sheet open={open} onClose={onClose} label="Talk to your coach" height={height}>
      <div className="flex flex-none items-center gap-2.5 border-b border-line py-3.5 pr-3 pl-5">
        <CoachMark size={28} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] font-semibold">Your coach</span>
          <span className="truncate text-[12.5px] text-sub">Talking about: {topic}</span>
        </span>
        <IconButton label="Close" onClick={onClose}>
          <CloseIcon size={20} />
        </IconButton>
      </div>
      <div ref={scroller} className="scrollbar-none min-h-0 flex-1 overflow-y-auto p-4">
        <AiModeNote />
        <MessageList messages={messages} typing={typing} avatars={false} density="compact" onDecide={decide} onRetry={retry} />
      </div>
      <div className="flex flex-none flex-col gap-2.5 px-4 pt-2.5 pb-6">
        <SuggestionChips chips={chips} onPick={send} variant="reply" className="justify-start" />
        {withComposer && <Composer onSend={send} disabled={typing} placeholder={composerPlaceholder} label={composerPlaceholder ?? "Ask your coach"} />}
      </div>
    </Sheet>
  );
}
