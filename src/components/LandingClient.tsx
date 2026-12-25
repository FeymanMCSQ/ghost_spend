"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Ghost,
  Layers,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  LayoutDashboard,
} from "lucide-react";
import { ProUpgradeModal } from "./ProUpgradeModal";
import { GhostSpendLogo } from "./GhostSpendLogo";
import { ConnectAiBanner } from "./ConnectAiBanner";
import { calculateAudit, SAMPLE_AUDIT_INPUTS } from "@/lib/calculations";
import { formatCurrency, formatMultiple, formatPayback, formatPercent } from "@/lib/format";

const sampleResults = calculateAudit(SAMPLE_AUDIT_INPUTS);

export function LandingClient() {
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  return (
    <div className="bg-zinc-50">
      <ConnectAiBanner />
      {/* Hero Section */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span>2026 Enterprise AI Spend Benchmark</span>
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl lg:leading-[1.08]">
                89% of companies use AI. Only 37% see bottom-line ROI.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                Audit your Q1 AI stack in 2 minutes. Spot ghost seats, overlapping tools, and true
                payback period before budgets lock.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/audit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-3 text-sm font-medium text-white shadow-subtle transition hover:bg-zinc-800"
                >
                  <span>Run Free AI Audit</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/audit/report?sample=true"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-medium text-zinc-800 shadow-subtle transition hover:border-zinc-400 hover:bg-zinc-50"
                >
                  <FileText className="h-4 w-4 text-zinc-500" />
                  <span>View Sample Report</span>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
                  No login or card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-zinc-400" />
                  Instant 1-page CFO PDF export
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-zinc-400" />
                  Realization-adjusted ROI math
                </span>
              </div>
            </div>

            {/* Right Executive Snapshot Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      Live Sample Snapshot
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-zinc-950">
                      48-Person Agency • 5 AI Tools + API
                    </p>
                  </div>
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-700 tabular-nums">
                    Score {sampleResults.benchmarkScore}/100
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3">
                    <p className="text-[11px] font-medium text-zinc-500">Annual AI Burn</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                      {formatCurrency(sampleResults.totalAnnualBurn)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                      {formatCurrency(sampleResults.totalMonthlyBurn)}/mo total
                    </p>
                  </div>

                  <div className="rounded-lg border border-rose-200/80 bg-rose-50/40 p-3">
                    <p className="text-[11px] font-medium text-rose-700">Annual Ghost Spend</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-rose-700 tabular-nums">
                      {formatCurrency(sampleResults.annualGhostSpend)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-rose-600 tabular-nums">
                      {formatPercent(sampleResults.ghostSpendPercentOfBurn)} of burn wasted
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3">
                    <p className="text-[11px] font-medium text-emerald-700">Realized Value</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-emerald-700 tabular-nums">
                      {formatCurrency(sampleResults.realizedAnnualValue)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-700/80 tabular-nums">
                      30% hard-cost realization
                    </p>
                  </div>

                  <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3">
                    <p className="text-[11px] font-medium text-zinc-500">Net ROI &amp; Payback</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                      {formatMultiple(sampleResults.roiMultiple)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                      Payback: {formatPayback(sampleResults.paybackMonths)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/60 px-3.5 py-2.5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div className="text-xs leading-relaxed text-amber-900">
                      <span className="font-semibold">Overlap Detected:</span> Paying for both
                      ChatGPT Team &amp; Claude Team across the same org ({sampleResults.overlapSeats}{" "}
                      redundant seats).
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs">
                  <span className="text-zinc-500">Benchmarked against 2026 cohorts</span>
                  <Link
                    href="/audit/report?sample=true"
                    className="inline-flex items-center gap-1 font-medium text-zinc-950 hover:underline"
                  >
                    <span>Inspect report</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Stat Benchmark Strip */}
      <section className="border-b border-zinc-200 bg-zinc-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid divide-y divide-zinc-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="py-4 sm:px-6 sm:py-0 sm:first:pl-0">
              <p className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
                89%
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">Adoption</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Mid-market and startup teams with active recurring AI SaaS or LLM API spend in 2026.
              </p>
            </div>

            <div className="py-4 sm:px-6 sm:py-0">
              <p className="font-mono text-3xl font-semibold tracking-tight text-amber-400 tabular-nums sm:text-4xl">
                37%
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">Seeing EBIT Impact</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Organizations turning time saved into measurable billable output or headcount leverage.
              </p>
            </div>

            <div className="py-4 sm:px-6 sm:py-0 sm:last:pr-0">
              <p className="font-mono text-3xl font-semibold tracking-tight text-emerald-400 tabular-nums sm:text-4xl">
                6%
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">High Performers</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Operators achieving &gt;3.0x realized ROI with &gt;75% weekly active seat utilization.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology / Product Pillars */}
      <section className="border-b border-zinc-200 bg-zinc-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
              CFO-Grade Audit Methodology
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              Stop measuring AI ROI on vendor vanity metrics.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Most ROI calculators assume 100% seat usage and count every saved minute as cash.
              GhostSpend models real-world adoption decay, tool overlap, and hard-cost realization.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-subtle">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700">
                <Ghost className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-950">Ghost Seat Detection</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Isolates annualized waste from paid licenses sitting idle week after week across
                ChatGPT, Claude, Cursor, Jasper, and design tools.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-subtle">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
                <Layers className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-950">
                Overlapping LLM Penalty
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Flags duplicate general-purpose LLM subscriptions covering the same headcount and
                quantifies immediate consolidation savings.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-subtle">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                <TrendingUp className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-950">
                Hard-Cost Realization
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Applies an explicit realization factor (default 35%) so finance leads see defensible
                net ROI, payback months, and board-ready PDF exports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section id="pricing" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
              Simple Micro-SaaS Pricing
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              Audit free today. Track every renewal automatically.
            </h2>
            <p className="mt-3 text-sm text-zinc-600 sm:text-base">
              Built for startup founders, agency owners, and RevOps/FinOps leads who want clarity
              without enterprise procurement friction.
            </p>
          </div>

          <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
            {/* Free Audit Tier */}
            <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-7 shadow-subtle">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-zinc-950">Free Audit</h3>
                  <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
                    Self-serve
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                    $0
                  </span>
                  <span className="text-sm text-zinc-500">/ forever</span>
                </div>
                <p className="mt-2 text-sm text-zinc-600">
                  Everything you need to run a boardroom-grade Q1 AI stack audit in two minutes.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-700">
                  {[
                    "Instant AI stack & API burn calculator",
                    "Ghost seat & overlapping LLM waste detection",
                    "2026 Benchmark Score (0–100) & tier rating",
                    "Automated 3-step quantified action plan",
                    "1-page Q1 Executive Audit PDF export",
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/audit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-950 transition hover:border-zinc-950 hover:bg-zinc-50"
                >
                  <span>Run Free AI Audit</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Pro Tracker Tier */}
            <div className="relative flex flex-col justify-between rounded-xl border-2 border-zinc-950 bg-zinc-950 p-7 text-white shadow-card">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">Pro Tracker</h3>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
                    Ongoing FinOps
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-white tabular-nums">
                    $39
                  </span>
                  <span className="text-sm text-zinc-400">/ month</span>
                </div>
                <p className="mt-2 text-sm text-zinc-300">
                  Continuous AI spend governance so ghost seats never creep back after Q1 cleanup.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-200">
                  {[
                    "Monthly AI spend & seat utilization tracking",
                    "Automated Slack & email ghost-seat alerts",
                    "Stripe, Ramp, Brex & corporate card CSV upload",
                    "Multi-department benchmarks (Eng, Sales, Mktg, Ops)",
                    "Historical 6-month burn vs. realized ROI trendline",
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setUpgradeOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  <span>Upgrade / Early Access</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Preview Pro Dashboard</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <GhostSpendLogo size={20} />
            <span className="font-semibold text-zinc-900">GhostSpend</span>
            <span>•</span>
            <span>B2B AI Spend &amp; ROI Audit</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/audit" className="hover:text-zinc-900">
              ROI Calculator
            </Link>
            <Link href="/audit/report?sample=true" className="hover:text-zinc-900">
              Sample Report
            </Link>
            <Link href="/dashboard" className="hover:text-zinc-900">
              Pro Tracker
            </Link>
          </div>
        </div>
      </footer>

      <ProUpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        source="landing-pricing"
      />
    </div>
  );
}
