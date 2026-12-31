"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#trust", label: "Trust & Privacy" },
  { href: "#roadmap", label: "Roadmap" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-8">
        <div className="flex items-center justify-self-start">
          <Logo href="/" />
        </div>

        <nav
          className="hidden items-center justify-center gap-7 lg:flex"
          aria-label="Primary"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-slate-400 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-5 justify-self-end lg:flex">
          <Link
            href="/workspace?sample=bakery-ecommerce"
            className="whitespace-nowrap text-sm font-medium text-slate-300 transition-colors hover:text-white"
          >
            Live Example
          </Link>
          <Link href="/workspace" className="btn-primary whitespace-nowrap px-4 py-2 text-xs">
            Open Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex rounded-lg border border-line-strong p-2 text-slate-300 hover:bg-white/5 hover:text-white lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-line bg-canvas-elevated px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
              <Link
                href="/workspace?sample=bakery-ecommerce"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary w-full"
              >
                Explore Example
              </Link>
              <Link
                href="/workspace"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                Start Building Your Brief
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
