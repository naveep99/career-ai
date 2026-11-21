import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "text" | "outline" | "muted";
type Size = "lg" | "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2.5 font-semibold no-underline transition-colors disabled:cursor-not-allowed select-none";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-white hover:text-white hover:bg-[#1f3245] disabled:bg-line disabled:text-sub",
  text: "bg-transparent text-navy font-medium hover:text-navy hover:bg-black/[.03] disabled:text-faint",
  outline: "bg-surface text-navy border border-line-strong hover:text-navy hover:bg-muted-2 disabled:text-faint",
  muted: "bg-muted text-navy hover:text-navy hover:bg-line",
};

const sizes: Record<Size, string> = {
  lg: "h-14 rounded-2xl px-5 text-[16px]",
  md: "h-12 rounded-[14px] px-4 text-[15px]",
  sm: "h-10 rounded-xl px-3.5 text-[14px]",
};

interface Common {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

export function buttonClass({ variant = "primary", size = "lg", block, className }: Omit<Common, "children">) {
  return cn(base, variants[variant], sizes[size], block && "w-full", className);
}

export function Button({ variant, size, block, className, children, type = "button", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass({ variant, size, block, className })} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, block, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass({ variant, size, block, className })} {...rest}>
      {children}
    </Link>
  );
}

/** 44×44 icon-only button. Requires an accessible label. */
export function IconButton({
  label,
  tone = "ghost",
  className,
  children,
  type = "button",
  ...rest
}: { label: string; tone?: "ghost" | "muted"; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "flex h-11 w-11 flex-none items-center justify-center rounded-xl text-ink transition-colors",
        tone === "muted" ? "bg-muted hover:bg-line" : "bg-transparent hover:bg-black/[.04]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
