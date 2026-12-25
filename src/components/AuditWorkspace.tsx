"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  FileText,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  AIToolItem,
  AuditInputs,
  calculateAudit,
  DEFAULT_AUDIT_INPUTS,
  DEPARTMENTS,
  Department,
  SAMPLE_AUDIT_INPUTS,
  ToolCategory,
} from "@/lib/calculations";
import { loadAuditInputs, resetAuditInputs, saveAuditInputs } from "@/lib/storage";
import {
  formatCurrency,
  formatMultiple,
  formatPayback,
  formatPercent,
  formatSignedPercent,
} from "@/lib/format";
import { TierBadge } from "./TierBadge";
import { AuditCharts } from "./AuditCharts";
import { ConnectAiBanner } from "./ConnectAiBanner";

export function AuditWorkspace() {
  const [inputs, setInputs] = useState<AuditInputs>(DEFAULT_AUDIT_INPUTS);
  const [hydrated, setHydrated] = useState(false);

  // Zone 2 collapsible CFO assumptions drawer — closed by default for 15-second founder flow
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Custom tool builder form
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customSeats, setCustomSeats] = useState(10);
  const [customPrice, setCustomPrice] = useState(25);
  const [customCategory, setCustomCategory] = useState<ToolCategory>("custom");

  useEffect(() => {
    const stored = loadAuditInputs();
    setInputs(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveAuditInputs(inputs);
  }, [inputs, hydrated]);

  const results = useMemo(() => calculateAudit(inputs), [inputs]);

  const usingDefaultAssumptions =
    inputs.blendedHourlyRate === DEFAULT_AUDIT_INPUTS.blendedHourlyRate &&
    inputs.adoptionRate === DEFAULT_AUDIT_INPUTS.adoptionRate &&
    inputs.hoursSavedPerWeek === DEFAULT_AUDIT_INPUTS.hoursSavedPerWeek &&
    inputs.realizationFactor === DEFAULT_AUDIT_INPUTS.realizationFactor;

  const updateField = <K extends keyof AuditInputs>(key: K, value: AuditInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const updateTool = (id: string, patch: Partial<AIToolItem>) => {
    setInputs((prev) => ({
      ...prev,
      tools: prev.tools.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const removeCustomTool = (id: string) => {
    setInputs((prev) => ({
      ...prev,
      tools: prev.tools.filter((t) => t.id !== id),
    }));
  };

  const handleAddCustomTool = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;

    const newTool: AIToolItem = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      vendor: "Custom Tool",
      category: customCategory,
      enabled: true,
      seats: Math.max(1, Number(customSeats) || 1),
      pricePerSeat: Math.max(0, Number(customPrice) || 0),
      isCustom: true,
    };

    setInputs((prev) => ({
      ...prev,
      tools: [...prev.tools, newTool],
    }));

    setCustomName("");
    setCustomSeats(10);
    setCustomPrice(25);
    setCustomCategory("custom");
    setShowAddCustom(false);
  };

  const handleReset = () => {
    const defaults = resetAuditInputs();
    setInputs(defaults);
  };

  const handleLoadSample = () => {
    setInputs(SAMPLE_AUDIT_INPUTS);
  };

  const ghostHeroAccent =
    results.totalAnnualBurn === 0
      ? "border-zinc-200 bg-white"
      : results.annualGhostSpend > 0
        ? "border-rose-200/90 bg-white"
        : "border-emerald-200/90 bg-white";

  const ghostHeroAmountColor =
    results.totalAnnualBurn === 0
      ? "text-zinc-900"
      : results.annualGhostSpend > 0
        ? "text-rose-700"
        : "text-emerald-700";

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-zinc-50 pb-12">
      <ConnectAiBanner />
      {/* Workspace Header */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl">
                AI Spend &amp; Ghost Seat Audit
              </h1>
              <span className="hidden rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-700 sm:inline-block">
                Auto-Saved
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              Set your team size and active AI tools to uncover annual wasted spend in 15 seconds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
            >
              <Sparkles className="h-3.5 w-3.5 text-zinc-500" />
              <span>Load Sample Stack</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
            >
              <RotateCcw className="h-3.5 w-3.5 text-zinc-500" />
              <span>Reset</span>
            </button>
            <Link
              href="/audit/report"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-subtle transition hover:bg-zinc-800"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Export Q1 Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Split-Screen Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 min-[960px]:grid-cols-12">
          {/* LEFT PANEL — PROGRESSIVE DISCLOSURE INPUTS */}
          <div className="space-y-5 min-[960px]:col-span-5">
            {/* ZONE 1A — Team Size & Primary Department */}
            <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-3">
                <Users className="h-4 w-4 text-zinc-500" />
                <h2 className="text-sm font-semibold text-zinc-950">1. Your Team</h2>
              </div>

              <div className="mt-4 space-y-5">
                {/* Team Size (synced slider + number input) */}
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="team-size"
                      className="text-xs font-medium text-zinc-700"
                    >
                      Team Size
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="team-size"
                        type="number"
                        min={1}
                        max={10000}
                        value={inputs.teamSize}
                        onChange={(e) =>
                          updateField("teamSize", Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-20 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-right font-mono text-sm font-semibold text-zinc-950 tabular-nums focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                      />
                      <span className="text-xs text-zinc-500">people</span>
                    </div>
                  </div>
                  <input
                    id="slider-team-size"
                    type="range"
                    min={1}
                    max={250}
                    step={1}
                    value={Math.min(250, inputs.teamSize)}
                    onChange={(e) => updateField("teamSize", Number(e.target.value))}
                    aria-label="Team Size slider"
                    className="mt-2.5 w-full"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400 tabular-nums">
                    <span>1</span>
                    <span>125</span>
                    <span>250+</span>
                  </div>
                </div>

                {/* Primary Department */}
                <div>
                  <label
                    htmlFor="primary-dept"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Primary Department
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="primary-dept"
                      value={inputs.department}
                      onChange={(e) => updateField("department", e.target.value as Department)}
                      className="block w-full appearance-none rounded-lg border border-zinc-300 bg-white py-2.5 pl-3 pr-9 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  </div>
                </div>
              </div>
            </section>

            {/* ZONE 1B — AI Tool Stack */}
            <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-zinc-500" />
                  <h2 className="text-sm font-semibold text-zinc-950">2. AI Tool Stack</h2>
                </div>
                <span className="font-mono text-xs font-semibold text-zinc-700 tabular-nums">
                  {formatCurrency(results.totalMonthlyBurn)}/mo
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {inputs.tools.map((tool) => {
                  const monthlyToolCost = tool.enabled ? tool.seats * tool.pricePerSeat : 0;
                  return (
                    <div
                      key={tool.id}
                      className={`rounded-lg border p-3.5 transition ${
                        tool.enabled
                          ? "border-zinc-300 bg-white"
                          : "border-zinc-200/80 bg-zinc-50/70 opacity-75"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={tool.enabled}
                            onChange={(e) => updateTool(tool.id, { enabled: e.target.checked })}
                            className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
                          />
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-medium text-zinc-950">{tool.name}</span>
                            {tool.category === "general-llm" && (
                              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                                General LLM
                              </span>
                            )}
                          </div>
                        </label>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                            {formatCurrency(monthlyToolCost)}/mo
                          </span>
                          {tool.isCustom && (
                            <button
                              type="button"
                              onClick={() => removeCustomTool(tool.id)}
                              className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Remove ${tool.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {tool.enabled && (
                        <div className="mt-3 grid grid-cols-2 gap-3 pl-6">
                          <div>
                            <label className="block text-[11px] text-zinc-500">Paid Seats</label>
                            <input
                              type="number"
                              min={0}
                              max={10000}
                              value={tool.seats}
                              onChange={(e) =>
                                updateTool(tool.id, {
                                  seats: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-950 tabular-nums focus:border-zinc-950 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-zinc-500">
                              Price / Seat ($/mo)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={2000}
                              value={tool.pricePerSeat}
                              onChange={(e) =>
                                updateTool(tool.id, {
                                  pricePerSeat: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-950 tabular-nums focus:border-zinc-950 focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Monthly LLM API Spend */}
              <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label
                      htmlFor="api-spend-input"
                      className="block text-xs font-semibold text-zinc-900"
                    >
                      Monthly LLM API Spend
                    </label>
                    <p className="text-[11px] text-zinc-500">
                      OpenAI, Anthropic, Gemini, Bedrock, etc.
                    </p>
                  </div>
                  <div className="relative w-28">
                    <span className="pointer-events-none absolute left-2.5 top-1.5 text-xs text-zinc-400">
                      $
                    </span>
                    <input
                      id="api-spend-input"
                      type="number"
                      min={0}
                      max={250000}
                      step={50}
                      value={inputs.monthlyApiSpend}
                      onChange={(e) =>
                        updateField("monthlyApiSpend", Math.max(0, Number(e.target.value) || 0))
                      }
                      className="block w-full rounded-md border border-zinc-300 bg-white py-1 pl-6 pr-2 font-mono text-xs font-medium text-zinc-950 tabular-nums focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={100}
                  value={Math.min(10000, inputs.monthlyApiSpend)}
                  onChange={(e) => updateField("monthlyApiSpend", Number(e.target.value))}
                  aria-label="Monthly LLM API Spend slider"
                  className="mt-3 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400 tabular-nums">
                  <span>$0/mo</span>
                  <span>$5,000/mo</span>
                  <span>$10,000+/mo</span>
                </div>
              </div>

              {/* Add Custom AI Tool */}
              <div className="mt-4">
                {showAddCustom ? (
                  <form
                    onSubmit={handleAddCustomTool}
                    className="rounded-lg border border-zinc-300 bg-zinc-50 p-3.5"
                  >
                    <p className="text-xs font-semibold text-zinc-900">Add Custom AI Tool</p>
                    <div className="mt-2.5 space-y-2.5">
                      <input
                        type="text"
                        required
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="Tool name (e.g., Perplexity Pro, Gong AI)"
                        className="block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] text-zinc-500">Seats</label>
                          <input
                            type="number"
                            min={1}
                            value={customSeats}
                            onChange={(e) => setCustomSeats(Math.max(1, Number(e.target.value) || 1))}
                            className="mt-0.5 block w-full rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-xs tabular-nums focus:border-zinc-950 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500">$/Seat/Mo</label>
                          <input
                            type="number"
                            min={0}
                            value={customPrice}
                            onChange={(e) => setCustomPrice(Math.max(0, Number(e.target.value) || 0))}
                            className="mt-0.5 block w-full rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-xs tabular-nums focus:border-zinc-950 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500">Type</label>
                          <div className="relative mt-0.5">
                            <select
                              value={customCategory}
                              onChange={(e) => setCustomCategory(e.target.value as ToolCategory)}
                              className="block w-full appearance-none rounded-md border border-zinc-300 bg-white py-1 pl-2 pr-6 text-xs focus:border-zinc-950 focus:outline-none"
                            >
                              <option value="custom">Specialized</option>
                              <option value="general-llm">General LLM</option>
                              <option value="coding">Coding</option>
                              <option value="copywriting">Copywriting</option>
                              <option value="design">Design</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowAddCustom(false)}
                          className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-200/70"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-md bg-zinc-950 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800"
                        >
                          Add Tool
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddCustom(true)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-950 hover:text-zinc-950"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Custom Tool</span>
                  </button>
                )}
              </div>
            </section>

            {/* ZONE 2 — Collapsed Accordion by Default ("Advanced / CFO Assumptions") */}
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-subtle">
              <button
                type="button"
                onClick={() => setAdvancedOpen((prev) => !prev)}
                aria-expanded={advancedOpen}
                aria-controls="cfo-assumptions-drawer"
                className="flex w-full items-start justify-between gap-3 p-4 text-left transition hover:bg-zinc-50/80"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-500" />
                    <span className="text-sm font-semibold text-zinc-950">
                      Advanced / CFO Assumptions
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 tabular-nums">
                    {usingDefaultAssumptions ? "Using 2026 industry defaults: " : "Custom model: "}
                    <span className="font-medium text-zinc-700">
                      ${inputs.blendedHourlyRate}/hr • {inputs.adoptionRate}% active seats •{" "}
                      {inputs.realizationFactor}% realization
                    </span>{" "}
                    — {advancedOpen ? "Click to collapse" : "Click to customize"}
                  </p>
                </div>
                <ChevronDown
                  className={`mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                    advancedOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {advancedOpen && (
                <div
                  id="cfo-assumptions-drawer"
                  className="space-y-5 border-t border-zinc-100 bg-zinc-50/40 p-5"
                >
                  {/* Blended Hourly Rate */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="hourly-rate"
                        className="block text-xs font-medium text-zinc-700"
                      >
                        Blended Hourly Rate ($/hr)
                      </label>
                      <div className="relative mt-1">
                        <span className="pointer-events-none absolute left-3 top-2 text-sm text-zinc-400">
                          $
                        </span>
                        <input
                          id="hourly-rate"
                          type="number"
                          min={0}
                          max={500}
                          value={inputs.blendedHourlyRate}
                          onChange={(e) =>
                            updateField("blendedHourlyRate", Math.max(0, Number(e.target.value) || 0))
                          }
                          className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-7 pr-3 font-mono text-sm text-zinc-950 tabular-nums focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="company-name"
                        className="block text-xs font-medium text-zinc-700"
                      >
                        Company Name{" "}
                        <span className="font-normal text-zinc-400">(for PDF)</span>
                      </label>
                      <input
                        id="company-name"
                        type="text"
                        value={inputs.companyName}
                        onChange={(e) => updateField("companyName", e.target.value)}
                        placeholder="e.g., Acme SaaS Inc."
                        className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                      />
                    </div>
                  </div>

                  {/* Weekly Active Adoption Rate */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="slider-adoption" className="font-medium text-zinc-800">
                        Weekly Active Adoption (%)
                      </label>
                      <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-zinc-950 ring-1 ring-zinc-200 tabular-nums">
                        {inputs.adoptionRate}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Percentage of paid seats actively used every week.
                    </p>
                    <input
                      id="slider-adoption"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={inputs.adoptionRate}
                      onChange={(e) => updateField("adoptionRate", Number(e.target.value))}
                      className="mt-2 w-full"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400 tabular-nums">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* Hours Saved / Week */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="slider-hours" className="font-medium text-zinc-800">
                        Hours Saved / Active User / Week
                      </label>
                      <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-zinc-950 ring-1 ring-zinc-200 tabular-nums">
                        {inputs.hoursSavedPerWeek.toFixed(1)} hrs
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Verified time reclaimed per weekly active user (48 work weeks/yr).
                    </p>
                    <input
                      id="slider-hours"
                      type="range"
                      min={0}
                      max={10}
                      step={0.1}
                      value={inputs.hoursSavedPerWeek}
                      onChange={(e) => updateField("hoursSavedPerWeek", Number(e.target.value))}
                      className="mt-2 w-full"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400 tabular-nums">
                      <span>0 hrs</span>
                      <span>5.0 hrs</span>
                      <span>10.0 hrs</span>
                    </div>
                  </div>

                  {/* Hard-Cost Realization Factor */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="slider-realization" className="font-medium text-zinc-800">
                        Hard-Cost Realization Factor (%)
                      </label>
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono font-semibold text-emerald-800 ring-1 ring-emerald-200 tabular-nums">
                        {inputs.realizationFactor}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Share of saved hours converted into billable output or headcount savings.
                    </p>
                    <input
                      id="slider-realization"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={inputs.realizationFactor}
                      onChange={(e) => updateField("realizationFactor", Number(e.target.value))}
                      className="mt-2 w-full"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400 tabular-nums">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT PANEL — HERO GHOST SPEND & LIVE EXECUTIVE DASHBOARD */}
          <div className="space-y-5 min-[960px]:sticky min-[960px]:top-20 min-[960px]:col-span-7">
            {/* HERO CARD: Annual Ghost Spend (Wasted Cash) + 2026 Benchmark Tier Badge */}
            <section className={`rounded-xl border p-6 shadow-card ${ghostHeroAccent}`}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      results.annualGhostSpend > 0 ? "bg-rose-600" : "bg-emerald-600"
                    }`}
                  />
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
                    Annual Ghost Spend (Wasted Cash)
                  </span>
                </div>
                <TierBadge tier={results.benchmarkTier} score={results.benchmarkScore} />
              </div>

              <div className="mt-4 flex flex-col justify-between gap-4 border-b border-zinc-100 pb-5 sm:flex-row sm:items-end">
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`font-mono text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl ${ghostHeroAmountColor}`}
                    >
                      {formatCurrency(results.annualGhostSpend)}
                    </span>
                    <span className="text-sm font-medium text-zinc-500">/ year</span>
                  </div>
                  <p className="mt-2 text-xs text-zinc-600 tabular-nums">
                    <strong className="font-semibold text-zinc-900">
                      {formatPercent(results.ghostSpendPercentOfBurn)}
                    </strong>{" "}
                    of your annual AI budget is leaking across{" "}
                    <strong className="font-semibold text-zinc-900">
                      {results.unusedSeats} idle seat{results.unusedSeats === 1 ? "" : "s"}
                    </strong>
                    {results.hasGeneralLlmOverlap
                      ? ` + ${results.overlapSeats} overlapping LLM seats`
                      : ""}
                    .
                  </p>
                </div>

                <div className="shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-left sm:text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Monthly Waste
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-zinc-950 tabular-nums">
                    {formatCurrency(results.annualGhostSpend / 12)}
                    <span className="text-xs font-normal text-zinc-400">/mo</span>
                  </p>
                </div>
              </div>

              {/* Benchmark Track & Verdict */}
              <div className="mt-4">
                <p className="text-xs text-zinc-600">{results.benchmarkTier.shortDescription}</p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      results.benchmarkTier.tone === "emerald"
                        ? "bg-emerald-600"
                        : results.benchmarkTier.tone === "amber"
                          ? "bg-amber-500"
                          : "bg-rose-600"
                    }`}
                    style={{ width: `${results.benchmarkScore}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-zinc-500">
                  <span>Bottom 63% • Cost Center</span>
                  <span>Middle 31% • Emerging ROI</span>
                  <span>Top 6% • High Performer</span>
                </div>
              </div>

              {/* Overlapping LLM Callout (inline inside hero when triggered) */}
              {results.hasGeneralLlmOverlap && (
                <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <p className="text-xs leading-relaxed text-amber-950">
                    <span className="font-semibold">
                      General LLM Overlap (+{formatCurrency(results.overlapPenalty)}/yr):
                    </span>{" "}
                    Paying for both {results.overlappingLlmNames.join(" & ")} creates ~
                    {results.overlapSeats} redundant licenses across your {inputs.teamSize}-person
                    team.
                  </p>
                </div>
              )}
            </section>

            {/* SECONDARY STAT PILLS ROW */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {/* Total Annual Burn */}
              <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3.5 shadow-subtle">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Total Annual Burn
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-zinc-950 tabular-nums">
                  {formatCurrency(results.totalAnnualBurn)}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                  {formatCurrency(results.totalMonthlyBurn)}/mo • {results.totalPaidSeats} seats
                </p>
              </div>

              {/* Realized Value */}
              <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3.5 shadow-subtle">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  Realized Value
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                  {formatCurrency(results.realizedAnnualValue)}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                  {Math.round(results.activeUsers)} active user
                  {Math.round(results.activeUsers) === 1 ? "" : "s"}
                </p>
              </div>

              {/* Net ROI */}
              <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3.5 shadow-subtle">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Net ROI
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span
                    className={`font-mono text-lg font-semibold tabular-nums ${
                      results.roiMultiple >= 1.2 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {formatMultiple(results.roiMultiple)}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium tabular-nums ${
                      results.netRoiPercent >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    ({formatSignedPercent(results.netRoiPercent)})
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                  {inputs.realizationFactor}% realized
                </p>
              </div>

              {/* Payback */}
              <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3.5 shadow-subtle">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Payback
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-zinc-950 tabular-nums">
                  {formatPayback(results.paybackMonths, results.totalAnnualBurn > 0)}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Hard-cost break-even
                </p>
              </div>
            </section>

            {/* Recharts Visualizations */}
            <AuditCharts results={results} />

            {/* Automated Action Plan */}
            <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex flex-col justify-between gap-2 border-b border-zinc-100 pb-3.5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950">
                    Automated Q1 Action Plan
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Quantified interventions generated from your current spend profile
                  </p>
                </div>
                {results.projectedBurnAfterFixes < results.totalAnnualBurn && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 tabular-nums">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      Projected ROI after cuts: {formatMultiple(results.projectedRoiMultipleAfterFixes)}
                    </span>
                  </div>
                )}
              </div>

              {results.recommendations.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-6 text-center text-xs text-zinc-500">
                  Enable at least one AI subscription or add LLM API spend to generate a quantified
                  Q1 action plan.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {results.recommendations.map((rec, index) => (
                    <div
                      key={rec.id}
                      className="flex flex-col justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/50 p-3.5 sm:flex-row sm:items-start"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[11px] font-semibold text-white">
                          {index + 1}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                rec.priority === "High"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {rec.priority} Priority
                            </span>
                            <span className="text-[11px] font-medium text-zinc-500">
                              {rec.category}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-zinc-950">{rec.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-600">{rec.detail}</p>
                        </div>
                      </div>

                      <div className="shrink-0 sm:text-right">
                        <span
                          className={`inline-block rounded-md border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${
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
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-950 p-4 text-white sm:flex-row">
                <div>
                  <p className="text-sm font-semibold">
                    Ready to share this with leadership or finance?
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Open the 1-page Q1 Executive Audit Report to export a clean PDF or copy a
                    board-ready summary.
                  </p>
                </div>
                <Link
                  href="/audit/report"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Open Executive Report</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
