"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { loadAuditInputs, saveWaitlistEntry } from "@/lib/storage";
import { calculateAudit } from "@/lib/calculations";

interface ProUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  source?: string;
  headline?: string;
  subtitle?: string;
}

const COMPANY_SIZES = [
  "1–15 employees",
  "16–50 employees",
  "51–150 employees",
  "151–500 employees",
  "500+ employees",
];

export function ProUpgradeModal({
  isOpen,
  onClose,
  source = "general",
  headline = "Upgrade to GhostSpend Pro",
  subtitle = "Automate monthly AI spend audits, catch ghost seats via Slack alerts, and upload Stripe/corporate card CSVs for $39/mo.",
}: ProUpgradeModalProps) {
  const [email, setEmail] = useState("");
  const [companySize, setCompanySize] = useState(COMPANY_SIZES[1]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        setSubmitted(false);
        setEmail("");
        setError("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setError("Please enter a valid work email address.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const currentInputs = loadAuditInputs();
      const currentResults = calculateAudit(currentInputs);

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "pro_waitlist",
          companySize,
          annualBurn: Math.round(currentResults.totalAnnualBurn),
          ghostSpend: Math.round(currentResults.annualGhostSpend),
          tier: `${currentResults.benchmarkTier.percentileLabel} • ${currentResults.benchmarkTier.label}`,
          context: source,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Unable to submit right now. Please try again.");
        setSubmitting(false);
        return;
      }

      saveWaitlistEntry({
        email: trimmed,
        companySize,
        source,
        createdAt: new Date().toISOString(),
      });
      setSubmitted(true);
    } catch {
      setError("Network error while saving your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    setSubmitted(false);
    setEmail("");
    setError("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="p-7 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-zinc-950">
              Early access reserved
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              We&apos;ve locked in the <span className="font-semibold text-zinc-900 tabular-nums">$39/mo</span>{" "}
              founding rate for <span className="font-medium text-zinc-900">{email}</span> ({companySize}).
              Your onboarding link and CSV importer invite will arrive shortly.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
            >
              Return to GhostSpend
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>Pro Tracker • $39/mo flat</span>
            </div>

            <h3
              id="pro-modal-title"
              className="mt-3 text-xl font-semibold tracking-tight text-zinc-950"
            >
              {headline}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{subtitle}</p>

            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50/80 p-3.5">
              <ul className="space-y-2 text-xs text-zinc-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Monthly spend &amp; seat utilization tracking across all departments</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Automated Slack &amp; email alerts when ghost seats exceed 15%</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>1-click Stripe, Ramp, Brex &amp; corporate card CSV billing ingestion</span>
                </li>
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="pro-work-email"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Work Email
                </label>
                <input
                  id="pro-work-email"
                  type="email"
                  required
                  disabled={submitting}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950 disabled:opacity-60"
                />
                {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
              </div>

              <div>
                <label
                  htmlFor="pro-company-size"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Company Size
                </label>
                <div className="relative mt-1">
                  <select
                    id="pro-company-size"
                    disabled={submitting}
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="block w-full appearance-none rounded-lg border border-zinc-300 bg-white py-2 pl-3 pr-9 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950 disabled:opacity-60"
                  >
                    {COMPANY_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-subtle transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Reserving access...</span>
                  </>
                ) : (
                  <>
                    <span>Request Pro Early Access</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
              <span>No credit card required today. Cancel anytime.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
