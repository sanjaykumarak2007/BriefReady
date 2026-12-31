import Link from "next/link";
import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

const PRODUCT_LINKS = [
  { href: "/workspace", label: "Open Workspace" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Core features" },
  { href: "#roadmap", label: "Round 3 roadmap" },
];

const SAMPLE_LINKS = [
  { href: "/workspace?sample=bakery-ecommerce", label: "Bakery E-Commerce" },
  { href: "/workspace?sample=college-event-portal", label: "College Event Portal" },
  { href: "/workspace?sample=food-delivery-app", label: "Food Delivery App" },
  { href: "/workspace?sample=negation-edge-case", label: "Negation Edge Case" },
];

const TRUST_LINKS = [
  { href: "#trust", label: "Privacy & Security" },
  { href: "/workspace", label: "Start Brief", accent: true },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-canvas-elevated/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          {/* Brand column */}
          <div className="max-w-sm shrink-0">
            <Logo href="/" size="md" />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Know what was asked. See what&apos;s missing. Ask before you build.
              Evidence-grounded project scoping without silent assumptions.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                <Lock className="h-3 w-3 shrink-0" />
                Session-only · No database
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 text-sky-300">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                Source-quote verified
              </span>
            </div>
          </div>

          {/* Link columns — evenly aligned */}
          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 lg:max-w-xl">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {PRODUCT_LINKS.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Sample Requests
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {SAMPLE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 transition-colors hover:text-white"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Trust
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {TRUST_LINKS.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="inline-flex items-center gap-1 font-medium text-sky-400 transition-colors hover:text-sky-300"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-line pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} BriefReady</p>
          <p>Know what was asked. See what&apos;s missing. Ask before you build.</p>
        </div>
      </div>
    </footer>
  );
}
