"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { SendIcon } from "@/components/icons";

/** Pill message input with a round send button (enabled only when there's text). */
export function Composer({
  onSend,
  placeholder = "Talk to your career coach...",
  label = "Message your career coach",
  disabled = false,
  className,
}: {
  onSend: (text: string) => void;
  placeholder?: string;
  label?: string;
  /** e.g. while the coach is replying */
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const canSend = !!draft.trim() && !disabled;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSend) return;
        onSend(draft.trim());
        setDraft("");
      }}
      className={cn("flex items-center gap-1 rounded-3xl border border-line bg-surface py-1 pr-1 pl-4", className)}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-10 min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none"
      />
      <button
        type="submit"
        aria-label="Send"
        aria-disabled={!canSend}
        className={cn(
          "flex h-10 w-10 flex-none items-center justify-center rounded-full border-0 transition-colors",
          canSend ? "bg-navy text-white" : "bg-line text-sub",
        )}
      >
        <SendIcon size={18} />
      </button>
    </form>
  );
}
