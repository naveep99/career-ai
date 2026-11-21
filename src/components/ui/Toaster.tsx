"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store";

const TOAST_MS = 3200;

/** Store-driven status toast (e.g. "Plan updated: 8 weeks at 5 hrs a week."). */
export function Toaster({ bottomOffset = 96 }: { bottomOffset?: number }) {
  const toast = useAppStore((s) => s.toast);
  const dismiss = useAppStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4" style={{ bottom: bottomOffset }}>
      <div role="status" aria-live="polite" className="w-full max-w-[440px]">
        {toast && (
          <p key={toast.id} className="m-0 rounded-2xl bg-ink px-4 py-3 text-[14px] leading-[1.4] text-white shadow-lift animate-toast">
            {toast.text}
          </p>
        )}
      </div>
    </div>
  );
}
