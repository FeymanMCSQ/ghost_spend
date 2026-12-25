"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  FileSpreadsheet,
  Flag,
  Lock,
  SlidersHorizontal,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { AuditInputs, calculateAudit, DEFAULT_AUDIT_INPUTS } from "@/lib/calculations";
import { loadAuditInputs } from "@/lib/storage";
import {
  buildHistoricalTrend,
  buildSeatUtilizationRows,
  MonthlyTrendPoint,
} from "@/lib/dashboardData";
import { formatCurrency, formatMultiple, formatPercent } from "@/lib/format";
import { TierBadge } from "./TierBadge";
import { ProUpgradeModal } from "./ProUpgradeModal";

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload: MonthlyTrendPoint }>;
  label?: string;
}) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3 text-xs shadow-card">
      <p className="font-semibold text-zinc-950">{label}</p>
      <div className="mt-2 space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-emerald-700">Realized Value:</span>
          <span className="font-semibold text-emerald-700">
            {formatCurrency(pt.monthlyRealizedValue)}/mo
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-zinc-700">AI Spend Burn:</span>
          <span className="font-semibold text-zinc-950">{formatCurrency(pt.monthlyBurn)}/mo</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-rose-700">Ghost Spend:</span>
          <span className="font-semibold text-rose-700">
            {formatCurrency(pt.monthlyGhostSpend)}/mo
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProDashboardClient() {
  const [inputs, setInputs] = useState<AuditInputs>(DEFAULT_AUDIT_INPUTS);
  const [modalConfig, setModalConfig] = useState<{
    open: boolean;
    source: string;
    headline: string;
    subtitle: string;
  }>({
    open: false,
    source: "dashboard",
    headline: "Upgrade to GhostSpend Pro",
    subtitle:
      "Unlock live Stripe/corporate card CSV ingestion, monthly ghost-seat tracking, and Slack downgrade alerts for $39/mo.",
  });

  useEffect(() => {
    setInputs(loadAuditInputs());
  }, []);

  const results = useMemo(() => calculateAudit(inputs), [inputs]);
  const trendData = useMemo(() => buildHistoricalTrend(inputs, results), [inputs, results]);
  const utilizationRows = useMemo(
    () => buildSeatUtilizationRows(inputs, results),
    [inputs, results]
  );

  const flaggedRows = utilizationRows.filter((r) => r.flagForDowngrade);
  const totalFlaggedMonthlyWaste = flaggedRows.reduce((s, r) => s + r.monthlyWaste, 0);

  const openModal = (source: string, headline: string, subtitle: string) => {
    setModalConfig({ open: true, source, headline, subtitle });
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-zinc-50 pb-16">
      {/* Pro Preview Banner */}
      <div className="border-b border-zinc-200 bg-zinc-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-3 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
              <Sparkles className="h-3 w-3" />
              Pro Tracker Preview
            </span>
            <span className="text-zinc-300">
              Synced with your saved audit ({inputs.companyName.trim() || inputs.department}) +
              6-month benchmark simulation.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/audit"
              className="inline-flex items-center gap-1 text-zinc-300 transition hover:text-white"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit Audit Inputs</span>
            </Link>
            <button
              type="button"
              onClick={() =>
                openModal(
                  "dashboard-banner",
                  "Activate GhostSpend Pro ($39/mo)",
                  "Turn this preview into live monthly FinOps tracking with CSV billing imports and automated Slack alerts."
                )
              }
              className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1.5 font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              <span>Unlock Live Pro</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Header */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              AI Spend &amp; Seat Utilization Tracker
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              Continuous monthly FinOps governance •{" "}
              <strong className="text-zinc-800">
                {inputs.companyName.trim() || `${inputs.department} Workspace`}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <TierBadge tier={results.benchmarkTier} score={results.benchmarkScore} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        {/* Top KPI Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-subtle">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Monthly AI Burn
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
              {formatCurrency(results.totalMonthlyBurn)}
              <span className="text-xs font-normal text-zinc-400">/mo</span>
            </p>
            <p className="mt-1 text-xs text-zinc-500 tabular-nums">
              {formatCurrency(results.totalAnnualBurn)}/yr annualized run-rate
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-4 shadow-subtle">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Monthly Realized Value
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {formatCurrency(results.realizedAnnualValue / 12)}
              <span className="text-xs font-normal text-emerald-700/70">/mo</span>
            </p>
            <p className="mt-1 text-xs text-emerald-700/80 tabular-nums">
              {formatMultiple(results.roiMultiple)} net realized ROI multiple
            </p>
          </div>

          <div className="rounded-xl border border-rose-200/80 bg-rose-50/30 p-4 shadow-subtle">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
              Reclaimable Ghost Spend
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-rose-700 tabular-nums">
              {formatCurrency(results.annualGhostSpend / 12)}
              <span className="text-xs font-normal text-rose-700/70">/mo</span>
            </p>
            <p className="mt-1 text-xs text-rose-700/80 tabular-nums">
              {flaggedRows.length} tool{flaggedRows.length === 1 ? "" : "s"} flagged for downgrade
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-subtle">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Active Seat Utilization
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
              {formatPercent(inputs.adoptionRate)}
            </p>
            <p className="mt-1 text-xs text-zinc-500 tabular-nums">
              Target &gt;75% for Top 6% cohort
            </p>
          </div>
        </section>

        {/* Chart + CSV Dropzone Row */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* 6-Month Trendline */}
          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle lg:col-span-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950">
                  Monthly AI Burn vs. Realized ROI (6-Month Trend)
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Historical trajectory anchored to your current March 2026 audit snapshot
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                  Realized Value
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-zinc-900" />
                  AI Burn
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
                  Ghost Spend
                </span>
              </div>
            </div>

            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="valueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="burnFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#18181b" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#18181b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#71717a", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`
                    }
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="monthlyRealizedValue"
                    stroke="#059669"
                    strokeWidth={2.2}
                    fill="url(#valueFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="monthlyBurn"
                    stroke="#18181b"
                    strokeWidth={2}
                    fill="url(#burnFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="monthlyGhostSpend"
                    stroke="#e11d48"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Column: CSV Dropzone + Slack Alert Preview */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            {/* Upload Stripe / Corporate Card CSV Dropzone */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-zinc-700" />
                  <h2 className="text-sm font-semibold text-zinc-950">
                    Upload Stripe / Card CSV
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600">
                  <Lock className="h-2.5 w-2.5" />
                  PRO
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Auto-detect AI charges &amp; shadow SaaS from Stripe, Ramp, Brex, or Amex statements.
              </p>

              <button
                type="button"
                onClick={() =>
                  openModal(
                    "dashboard-csv-upload",
                    "Unlock CSV Billing Ingestion",
                    "Automatically classify OpenAI, Anthropic, Cursor, and shadow AI card charges every month with GhostSpend Pro ($39/mo)."
                  )
                }
                className="group mt-4 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/80 px-4 py-7 text-center transition hover:border-zinc-950 hover:bg-zinc-100/70"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-subtle transition group-hover:scale-105 group-hover:text-zinc-950">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-zinc-950">
                  Drop Stripe or corporate card CSV here
                </p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  or click to browse • Ramp, Brex, Mercury, Stripe
                </p>
                <span className="mt-3 inline-flex items-center gap-1 rounded-md bg-zinc-950 px-3 py-1 text-[11px] font-medium text-white">
                  <span>Upload CSV (Pro)</span>
                </span>
              </button>
            </div>

            {/* Automated Slack Alert Preview */}
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-subtle">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-amber-600" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                    Next Automated Alert
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">Slack #finops</span>
              </div>
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs leading-relaxed text-amber-950">
                <p className="font-semibold">
                  {flaggedRows.length > 0
                    ? `${flaggedRows.length} tool${flaggedRows.length === 1 ? "" : "s"} exceeded 40% idle-seat threshold`
                    : "Weekly seat hygiene check scheduled"}
                </p>
                <p className="mt-1 text-[11px] text-amber-900/90 tabular-nums">
                  {totalFlaggedMonthlyWaste > 0
                    ? `Downgrading inactive seats recovers ${formatCurrency(totalFlaggedMonthlyWaste)}/mo (${formatCurrency(totalFlaggedMonthlyWaste * 12)}/yr) before next renewal.`
                    : "GhostSpend monitors weekly usage drops and posts 1-click renewal reminders."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Seat Utilization Table */}
        <section className="rounded-xl border border-zinc-200 bg-white shadow-subtle">
          <div className="flex flex-col justify-between gap-2 border-b border-zinc-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">
                Seat Utilization &amp; Downgrade Flags
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Simulated per-tool active seat telemetry weighted around your {inputs.adoptionRate}%
                overall weekly adoption rate
              </p>
            </div>
            {flaggedRows.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800 tabular-nums">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>
                  {flaggedRows.length} tool{flaggedRows.length === 1 ? "" : "s"} flagged •{" "}
                  {formatCurrency(totalFlaggedMonthlyWaste)}/mo idle
                </span>
              </span>
            )}
          </div>

          {utilizationRows.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              No seat-based AI tools enabled in your audit.{" "}
              <Link href="/audit" className="font-medium text-zinc-950 underline">
                Add tools in the ROI calculator
              </Link>
              .
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="px-5 py-3">AI Tool</th>
                    <th className="px-4 py-3 text-right">Paid Seats</th>
                    <th className="px-4 py-3 text-right">Weekly Active</th>
                    <th className="px-4 py-3">Utilization</th>
                    <th className="px-4 py-3 text-right">Monthly Spend</th>
                    <th className="px-4 py-3 text-right">Monthly Waste</th>
                    <th className="px-5 py-3 text-right">Action Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {utilizationRows.map((row) => (
                    <tr key={row.id} className="transition hover:bg-zinc-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-zinc-950">{row.toolName}</p>
                        <p className="text-[11px] text-zinc-500">{row.flagReason}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-zinc-800 tabular-nums">
                        {row.paidSeats}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-zinc-800 tabular-nums">
                        {row.activeSeats}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className={`h-full rounded-full ${
                                row.utilizationPct >= 75
                                  ? "bg-emerald-600"
                                  : row.utilizationPct >= 60
                                    ? "bg-amber-500"
                                    : "bg-rose-600"
                              }`}
                              style={{ width: `${row.utilizationPct}%` }}
                            />
                          </div>
                          <span className="font-mono font-medium text-zinc-900 tabular-nums">
                            {row.utilizationPct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-zinc-950 tabular-nums">
                        {formatCurrency(row.monthlyCost)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-semibold tabular-nums ${
                          row.monthlyWaste > 0 ? "text-rose-700" : "text-zinc-400"
                        }`}
                      >
                        {formatCurrency(row.monthlyWaste)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {row.flagForDowngrade ? (
                          <button
                            type="button"
                            onClick={() =>
                              openModal(
                                `flag-downgrade-${row.id}`,
                                `Automate Downgrades for ${row.toolName}`,
                                `GhostSpend Pro identifies inactive users and triggers Slack confirmation before downgrading ${row.paidSeats - row.activeSeats} idle seats (${formatCurrency(row.monthlyWaste * 12)}/yr savings).`
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100"
                          >
                            <Flag className="h-3 w-3" />
                            <span>Flag for Downgrade</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Healthy</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <ProUpgradeModal
        isOpen={modalConfig.open}
        onClose={() => setModalConfig((prev) => ({ ...prev, open: false }))}
        source={modalConfig.source}
        headline={modalConfig.headline}
        subtitle={modalConfig.subtitle}
      />
    </div>
  );
}
