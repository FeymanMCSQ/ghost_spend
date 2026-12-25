"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Loader2,
  Lock,
  Printer,
  Sparkles,
  X,
} from "lucide-react";
import {
  AuditInputs,
  calculateAudit,
  DEFAULT_AUDIT_INPUTS,
  SAMPLE_AUDIT_INPUTS,
} from "@/lib/calculations";
import {
  loadAuditInputs,
  loadReportLeadState,
  saveReportLeadState,
} from "@/lib/storage";
import {
  formatCurrency,
  formatMultiple,
  formatPayback,
  formatPercent,
  formatSignedPercent,
} from "@/lib/format";
import {
  buildShareableSummaryText,
  downloadExecutiveAuditPdf,
} from "@/lib/pdfExport";
import { TierBadge } from "./TierBadge";
import { ProUpgradeModal } from "./ProUpgradeModal";
import { GhostSpendLogo } from "./GhostSpendLogo";

export function ExecutiveReportClient() {
  const searchParams = useSearchParams();
  const isSample = searchParams.get("sample") === "true";

  const [inputs, setInputs] = useState<AuditInputs>(
    isSample ? SAMPLE_AUDIT_INPUTS : DEFAULT_AUDIT_INPUTS
  );
  const [copied, setCopied] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [leadEmail, setLeadEmail] = useState("");
  const [leadError, setLeadError] = useState("");
  const [gateSubmitting, setGateSubmitting] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  useEffect(() => {
    if (isSample) {
      setInputs(SAMPLE_AUDIT_INPUTS);
    } else {
      setInputs(loadAuditInputs());
    }
    const lead = loadReportLeadState();
    setUnlocked(lead.unlocked);
  }, [isSample]);

  useEffect(() => {
    if (!gateOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !gateSubmitting) setGateOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gateOpen, gateSubmitting]);

  const results = useMemo(() => calculateAudit(inputs), [inputs]);

  const orgTitle =
    inputs.companyName.trim() || `${inputs.department} Team (${inputs.teamSize} Employees)`;

  const generatedDate = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    []
  );

  const handleDownloadClick = () => {
    if (unlocked) {
      downloadExecutiveAuditPdf(inputs, results);
    } else {
      setGateOpen(true);
    }
  };

  const handleGateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = leadEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setLeadError("Please enter a valid work email address.");
      return;
    }

    setLeadError("");
    setGateSubmitting(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "pdf_gate",
          companySize: `${inputs.teamSize} employees`,
          annualBurn: Math.round(results.totalAnnualBurn),
          ghostSpend: Math.round(results.annualGhostSpend),
          tier: `${results.benchmarkTier.percentileLabel} • ${results.benchmarkTier.label}`,
          context: isSample ? "sample-report" : "user-report",
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setLeadError(data.error || "Unable to unlock PDF right now. Please try again.");
        setGateSubmitting(false);
        return;
      }

      saveReportLeadState({ unlocked: true, email: trimmed });
      setUnlocked(true);
      setGateOpen(false);
      downloadExecutiveAuditPdf(inputs, results);
    } catch {
      setLeadError("Network error while saving your email. Please try again or skip below.");
    } finally {
      setGateSubmitting(false);
    }
  };

  const handleGateSkip = () => {
    setGateOpen(false);
    downloadExecutiveAuditPdf(inputs, results);
  };

  const handleCopySummary = async () => {
    const text = buildShareableSummaryText(inputs, results);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy via textarea
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const maxComparison = Math.max(
    results.realizedAnnualValue,
    results.activeAnnualSpend,
    results.annualGhostSpend,
    1
  );

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-zinc-100/70 pb-16 pt-6">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Sample Mode Notice */}
        {isSample && (
          <div className="mb-4 flex flex-col items-start justify-between gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-xs text-zinc-700 shadow-subtle sm:flex-row sm:items-center no-print">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>
                You are viewing a <strong className="text-zinc-950">Sample Q1 Audit Report</strong>{" "}
                (48-person agency). Run your own stack numbers in 2 minutes.
              </span>
            </div>
            <Link
              href="/audit"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-950 hover:underline"
            >
              <span>Audit my stack</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center no-print">
          <Link
            href="/audit"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to ROI Calculator</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 shadow-subtle transition hover:bg-zinc-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Summary Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Copy Shareable Summary</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 shadow-subtle transition hover:bg-zinc-50"
              title="Print 1-page view"
            >
              <Printer className="h-3.5 w-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadClick}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-subtle transition hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Q1 Audit PDF</span>
            </button>
          </div>
        </div>

        {/* 1-PAGE BOARDROOM REPORT SHEET */}
        <article className="print-sheet rounded-xl border border-zinc-200 bg-white p-6 shadow-card sm:p-9">
          {/* Document Header */}
          <header className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-2">
                <GhostSpendLogo size={24} />
                <span className="text-sm font-semibold tracking-tight text-zinc-950">
                  GhostSpend
                </span>
                <span className="text-xs text-zinc-400">•</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Q1 2026 Executive AI Audit
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                {orgTitle}
              </h1>
              <p className="mt-1 text-xs text-zinc-500 tabular-nums">
                Department: <strong className="text-zinc-800">{inputs.department}</strong> • Team:{" "}
                <strong className="text-zinc-800">{inputs.teamSize}</strong> • Blended Rate:{" "}
                <strong className="text-zinc-800">${inputs.blendedHourlyRate}/hr</strong> • Weekly
                Adoption: <strong className="text-zinc-800">{inputs.adoptionRate}%</strong>
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <TierBadge tier={results.benchmarkTier} score={results.benchmarkScore} />
              <p className="font-mono text-[11px] text-zinc-500">Generated {generatedDate}</p>
            </div>
          </header>

          {/* 4 Executive Financial KPIs */}
          <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Total Annual Burn
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-zinc-950 tabular-nums">
                {formatCurrency(results.totalAnnualBurn)}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                {formatCurrency(results.totalMonthlyBurn)}/mo ({results.totalPaidSeats} seats)
              </p>
            </div>

            <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-700">
                Annual Ghost Spend
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-rose-700 tabular-nums">
                {formatCurrency(results.annualGhostSpend)}
              </p>
              <p className="mt-0.5 text-[11px] text-rose-700/80 tabular-nums">
                {formatPercent(results.ghostSpendPercentOfBurn)} of burn wasted
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                Realized Annual Value
              </p>
              <p className="mt-1 font-mono text-xl font-semibold text-emerald-700 tabular-nums">
                {formatCurrency(results.realizedAnnualValue)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-700/80 tabular-nums">
                {inputs.realizationFactor}% hard-cost realization
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Net ROI &amp; Payback
              </p>
              <p
                className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                  results.roiMultiple >= 1.2 ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {formatMultiple(results.roiMultiple)}{" "}
                <span className="text-xs font-medium">
                  ({formatSignedPercent(results.netRoiPercent)})
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                Payback: {formatPayback(results.paybackMonths, results.totalAnnualBurn > 0)}
              </p>
            </div>
          </section>

          {/* Capital Efficiency Bars (Print-Safe Vector Bars) */}
          <section className="mt-6 rounded-lg border border-zinc-200 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                Annual Capital Efficiency Comparison
              </h2>
              <span className="text-[11px] text-zinc-500">
                Benchmark Tier: <strong className="text-zinc-800">{results.benchmarkTier.percentileLabel}</strong>
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {[
                {
                  label: "Realized Annual Value",
                  value: results.realizedAnnualValue,
                  barClass: "bg-emerald-600",
                },
                {
                  label: "Active AI Spend",
                  value: results.activeAnnualSpend,
                  barClass: "bg-zinc-900",
                },
                {
                  label: "Ghost Spend (Unused + Overlap)",
                  value: results.annualGhostSpend,
                  barClass: "bg-rose-600",
                },
              ].map((row) => {
                const width = Math.max(2, (row.value / maxComparison) * 100);
                return (
                  <div key={row.label} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <div className="col-span-5 text-zinc-700 sm:col-span-4">{row.label}</div>
                    <div className="col-span-5 sm:col-span-6">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className={`h-full rounded-full ${row.barClass}`}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                    <div className="col-span-2 text-right font-mono font-semibold text-zinc-950 tabular-nums">
                      {formatCurrency(row.value)}
                    </div>
                  </div>
                );
              })}
            </div>

            {results.hasGeneralLlmOverlap && (
              <div className="mt-3 flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>
                  Overlap penalty applied: <strong>{results.overlapSeats} redundant seats</strong>{" "}
                  detected across {results.overlappingLlmNames.join(" & ")} (+
                  {formatCurrency(results.overlapPenalty)}/yr).
                </span>
              </div>
            )}
          </section>

          {/* Cost Breakdown Table */}
          <section className="mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              AI Stack Cost Breakdown (Highest to Lowest Burn)
            </h2>
            <div className="mt-2.5 overflow-x-auto rounded-lg border border-zinc-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="px-3.5 py-2.5">Tool / Line Item</th>
                    <th className="px-3 py-2.5 text-right">Seats</th>
                    <th className="px-3 py-2.5 text-right">Monthly</th>
                    <th className="px-3 py-2.5 text-right">Annual Burn</th>
                    <th className="px-3.5 py-2.5 text-right">Est. Ghost Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {results.toolBreakdown.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/60">
                      <td className="px-3.5 py-2.5 font-medium text-zinc-950">
                        {item.name}
                        <span className="ml-1.5 text-[11px] font-normal text-zinc-400">
                          {item.vendor}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-zinc-700 tabular-nums">
                        {item.isApi ? "Usage" : item.seats}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-zinc-700 tabular-nums">
                        {formatCurrency(item.monthlySpend)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-zinc-950 tabular-nums">
                        {formatCurrency(item.annualSpend)}
                      </td>
                      <td
                        className={`px-3.5 py-2.5 text-right font-mono font-medium tabular-nums ${
                          item.annualGhostSpend > 0 ? "text-rose-700" : "text-zinc-400"
                        }`}
                      >
                        {item.isApi ? "$0" : formatCurrency(item.annualGhostSpend)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recommended Q1 Action Plan */}
          <section className="mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Recommended Q1 Action Plan
            </h2>
            {results.recommendations.length === 0 ? (
              <div className="mt-2.5 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/70 p-4 text-xs text-zinc-500">
                No active AI spend detected. Add subscriptions or API spend in the calculator to
                generate Q1 cost and ROI recommendations.
              </div>
            ) : (
              <div className="mt-2.5 space-y-2.5">
                {results.recommendations.map((rec, index) => (
                  <div
                    key={rec.id}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-zinc-200 p-3.5 sm:flex-row sm:items-start"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-zinc-950">{rec.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-600">
                          {rec.detail}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 self-start rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        rec.impactType === "savings"
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {rec.impactType === "savings"
                        ? `Save ${formatCurrency(rec.annualImpact)}/yr`
                        : `+${formatCurrency(rec.annualImpact)}/yr`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Bottom Pro CTA Banner Inside the Report */}
          <footer className="mt-7 flex flex-col items-start justify-between gap-4 rounded-xl bg-zinc-950 p-5 text-white sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold">
                Want to track this automatically every month? Upgrade to GhostSpend Pro ($39/mo).
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Upload Stripe/corporate card CSVs, catch inactive seats via Slack alerts, and track
                multi-department ROI trends automatically.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => setUpgradeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                <span>Upgrade to Pro</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </footer>
        </article>
      </div>

      {/* Email Capture Gate Modal for PDF Download */}
      {gateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-gate-title"
        >
          <div className="relative w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setGateOpen(false)}
              className="absolute right-4 top-4 rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              aria-label="Close email gate"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-900">
              <Lock className="h-4 w-4" />
            </div>

            <h3
              id="pdf-gate-title"
              className="mt-4 text-lg font-semibold tracking-tight text-zinc-950"
            >
              Enter work email to unlock PDF &amp; save audit
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
              We&apos;ll generate your 1-page boardroom Q1 PDF immediately and send you Q2
              benchmark updates when enterprise AI pricing shifts.
            </p>

            <form onSubmit={handleGateSubmit} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="gate-work-email"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Work Email
                </label>
                <input
                  id="gate-work-email"
                  type="email"
                  required
                  disabled={gateSubmitting}
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="finance@company.com"
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950 disabled:opacity-60"
                />
                {leadError && <p className="mt-1 text-xs text-rose-600">{leadError}</p>}
              </div>

              <button
                type="submit"
                disabled={gateSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {gateSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Unlocking PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Unlock &amp; Download Q1 PDF</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-3 text-center">
              <button
                type="button"
                disabled={gateSubmitting}
                onClick={handleGateSkip}
                className="text-xs font-medium text-zinc-500 underline-offset-2 transition hover:text-zinc-800 hover:underline disabled:opacity-50"
              >
                Skip for now &amp; download directly
              </button>
            </div>
          </div>
        </div>
      )}

      <ProUpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        source="executive-report"
      />
    </div>
  );
}
