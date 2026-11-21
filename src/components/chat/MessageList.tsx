"use client";

import type { CoachMessage } from "@/domain/types";
import { cn } from "@/lib/cn";
import { CoachMark } from "@/components/ui/CoachMark";
import { TypingDots } from "@/components/ui/Skeleton";
import { ActionCard } from "./ActionCard";
import { ProposalCard } from "./ProposalCard";

type Density = "mobile" | "desktop" | "compact";

const bubble = {
  coach: "bg-surface text-ink rounded-[4px_18px_18px_18px]",
  user: "bg-navy text-white rounded-[18px_18px_4px_18px]",
};

const text: Record<Density, string> = {
  mobile: "px-3.5 py-[11px] text-[15px] leading-[1.5]",
  compact: "px-3.5 py-[11px] text-[15px] leading-[1.5]",
  desktop: "px-4 py-3 text-[15.5px] leading-[1.55]",
};

export function MessageBubble({ message, density = "mobile" }: { message: CoachMessage; density?: Density }) {
  const isUser = message.role === "user";
  return (
    <p
      className={cn(
        "m-0 whitespace-pre-line",
        text[density],
        isUser ? bubble.user : bubble.coach,
        isUser ? (density === "desktop" ? "max-w-[480px]" : "max-w-[280px]") : density === "desktop" ? "" : "max-w-[286px]",
      )}
    >
      {message.text}
    </p>
  );
}

export function TypingIndicator({ avatar = true, size = 26 }: { avatar?: boolean; size?: number }) {
  return (
    <div className="mt-1 flex items-center gap-2" role="status" aria-label="Coach is typing">
      {avatar && <CoachMark size={size} />}
      <span className="flex rounded-[4px_18px_18px_18px] bg-surface px-4 py-[15px]">
        <TypingDots />
      </span>
    </div>
  );
}

/**
 * Conversation: coach avatar only on the first message of a run,
 * user messages right-aligned, action cards below the coach text.
 */
export function MessageList({
  messages,
  typing = false,
  density = "mobile",
  avatars = true,
  onDecide,
  onRetry,
}: {
  messages: CoachMessage[];
  typing?: boolean;
  density?: Density;
  /** Contextual sheets in the prototype show bubbles without avatars. */
  avatars?: boolean;
  /** Decide on a proposed plan change in a message */
  onDecide?: (messageId: string, decision: "apply" | "cancel") => void;
  /** Re-send after a failed reply (shown on the last message only) */
  onRetry?: () => void;
}) {
  const avatarSize = density === "desktop" ? 30 : 26;
  return (
    <div className="flex flex-col gap-2" aria-live="polite" aria-relevant="additions">
      {messages.map((m, i) => {
        if (m.role === "user") {
          return (
            <div key={m.id} className="my-1.5 flex justify-end animate-rise">
              <MessageBubble message={m} density={density} />
            </div>
          );
        }
        const prev = messages[i - 1];
        const lead = !prev || prev.role !== "coach";
        return (
          <div key={m.id} className={cn("flex items-start gap-2 animate-rise", lead && i > 0 && "mt-2")}>
            {avatars && (lead ? <CoachMark size={avatarSize} /> : <span className="flex-none" style={{ width: avatarSize }} />)}
            <div className={cn("flex min-w-0 flex-col gap-2", density === "desktop" && "flex-1")}>
              <MessageBubble message={m} density={density} />
              {m.action && <ActionCard action={m.action} />}
              {m.proposal && <ProposalCard proposal={m.proposal} onDecide={onDecide ? (d) => onDecide(m.id, d) : undefined} />}
              {m.retry && onRetry && i === messages.length - 1 && !typing && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="h-10 self-start rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy hover:bg-muted-2"
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        );
      })}
      {typing && <TypingIndicator avatar={avatars} size={avatarSize} />}
    </div>
  );
}
