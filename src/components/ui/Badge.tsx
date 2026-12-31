import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "confirmed"
  | "unclear"
  | "missing"
  | "unverified"
  | "accent"
  | "neutral"
  | "reply"
  | "manual";

const STYLES: Record<BadgeVariant, string> = {
  confirmed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  unclear: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  missing: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  unverified: "border-slate-500/40 bg-slate-500/15 text-slate-300 border-dashed",
  accent: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  neutral: "border-line-strong bg-white/[0.04] text-slate-300",
  reply: "border-indigo-400/35 bg-indigo-500/15 text-indigo-200",
  manual: "border-amber-400/35 bg-amber-500/10 text-amber-200",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 tracking-wide",
        STYLES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
