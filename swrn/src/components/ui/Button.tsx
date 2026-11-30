import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/format";

type Variant = "solid" | "outline" | "light" | "outline-light";

const base =
  "group/btn relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden px-7 py-3.5 text-[0.75rem] font-normal uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-200 ease-[var(--ease-swrn)] active:scale-[0.985] disabled:opacity-60 select-none";

const variants: Record<Variant, string> = {
  solid: "bg-slate text-ivory hover:bg-espresso",
  outline: "border border-espresso/70 text-espresso hover:bg-espresso hover:text-ivory",
  light: "bg-ivory text-espresso hover:bg-blush",
  "outline-light": "border border-ivory/70 text-ivory hover:bg-ivory hover:text-slate",
};

export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 10"
      aria-hidden
      className={cn(
        "h-2.5 w-[1.375rem] shrink-0 transition-transform duration-300 ease-[var(--ease-swrn)] group-hover/btn:translate-x-1 group-hover/link:translate-x-1",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
    >
      <path d="M0 5h20.5M16.5 1l4 4-4 4" />
    </svg>
  );
}

type Common = { variant?: Variant; arrow?: boolean; className?: string; children: ReactNode };

export function ButtonLink({ variant = "solid", arrow, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, variants[variant], className)} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </Link>
  );
}

export function Button({
  variant = "solid",
  arrow,
  loading,
  className,
  children,
  ...rest
}: Common & { loading?: boolean } & ComponentProps<"button">) {
  return (
    <button className={cn(base, variants[variant], className)} aria-busy={loading || undefined} {...rest}>
      <span className={cn("transition-opacity duration-200", loading && "opacity-0")}>{children}</span>
      {arrow && !loading && <Arrow />}
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <span className="h-px w-10 origin-left animate-[btn-load_900ms_var(--ease-swrn-inout)_infinite] bg-current" />
        </span>
      )}
    </button>
  );
}

/** Quiet text link with an arrow, used inside editorial sections. */
export function TextLink({ className, children, ...rest }: { className?: string; children: ReactNode } & ComponentProps<typeof Link>) {
  return (
    <Link className={cn("group/link label inline-flex items-center gap-3 py-2", className)} {...rest}>
      <span className="link-underline">{children}</span>
      <Arrow />
    </Link>
  );
}
