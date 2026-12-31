import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  size?: "sm" | "md";
  subtitle?: string;
  className?: string;
}

export function Logo({
  href = "/",
  size = "md",
  subtitle,
  className,
}: LogoProps) {
  const iconSize = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const textSize = size === "sm" ? "text-sm" : "text-base";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          iconSize,
          "relative flex shrink-0 items-center justify-center rounded-lg border border-sky-400/35 bg-gradient-to-br from-sky-400/20 via-blue-500/15 to-slate-900 shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]"
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className={size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5"}
          fill="none"
        >
          <path
            d="M6 5.5C6 4.67157 6.67157 4 7.5 4H14.5L18 7.5V18.5C18 19.3284 17.3284 20 16.5 20H7.5C6.67157 20 6 19.3284 6 18.5V5.5Z"
            stroke="#38BDF8"
            strokeWidth="1.6"
          />
          <path
            d="M9 11L11.2 13.2L15.2 9"
            stroke="#34D399"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 16H14.5"
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            textSize,
            "font-semibold tracking-tight text-white"
          )}
        >
          Brief<span className="text-sky-400">Ready</span>
        </span>
        {subtitle ? (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link
      href={href}
      className="rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-none"
      aria-label="BriefReady Home"
    >
      {content}
    </Link>
  );
}
