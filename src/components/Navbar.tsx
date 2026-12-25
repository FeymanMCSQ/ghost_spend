"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Calculator, FileText, LayoutDashboard, Menu, X } from "lucide-react";
import { ProUpgradeModal } from "./ProUpgradeModal";

const NAV_ITEMS = [
  { href: "/audit", label: "ROI Audit", icon: Calculator },
  { href: "/audit/report", label: "Q1 Report", icon: FileText },
  { href: "/dashboard", label: "Pro Tracker", icon: LayoutDashboard },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-md no-print">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-zinc-950 transition hover:opacity-85"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-950 text-white shadow-subtle">
                <BarChart3 className="h-4 w-4" />
              </div>
              <span className="text-base font-semibold tracking-tight">StackROI</span>
              <span className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-600 sm:inline-block">
                2026
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === "/audit" && pathname === "/audit");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-zinc-100 text-zinc-950"
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
            >
              Pro Tracker <span className="ml-1 font-mono text-zinc-500">$39/mo</span>
            </button>
            <Link
              href="/audit"
              className="rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-subtle transition hover:bg-zinc-800"
            >
              Run Free Audit
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md p-2 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-zinc-100 text-zinc-950" : "text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-zinc-500" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="mt-2 flex flex-col gap-2 border-t border-zinc-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setUpgradeOpen(true);
                  }}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800"
                >
                  Upgrade to Pro ($39/mo)
                </button>
                <Link
                  href="/audit"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg bg-zinc-950 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Run Free Audit
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <ProUpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        source="navbar"
      />
    </>
  );
}
