"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Plug,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from "lucide-react";

const DEFAULT_ORIGIN = (process.env.NEXT_PUBLIC_APP_URL || "https://nullseat.com").replace(
  /\/$/,
  ""
);
const CLAUDE_PLUGINS_URL = "https://claude.ai/plugins";
const CHATGPT_PLUGINS_URL = "https://chatgpt.com/plugins";

const EXAMPLE_PROMPTS = [
  {
    id: "agency-overlap",
    label: "Agency Overlap Audit",
    prompt:
      "Use NullSeat to audit my 25-person agency paying for 25 ChatGPT Team seats, 20 Claude Team seats, and $500/mo in API spend.",
  },
  {
    id: "csv-audit",
    label: "Real Billing CSV Audit (Zero Manual Entry)",
    prompt:
      "Use NullSeat's audit_billing_csv tool on this corporate card CSV for my 30-person team to find every AI charge, duplicate LLM subscription, and our annual ghost spend: [paste Ramp / Brex / Stripe CSV here]",
  },
  {
    id: "eng-roi",
    label: "Lean Engineering ROI Check",
    prompt:
      "Run a NullSeat ROI audit for our 12-person engineering team ($95/hr) using 12 Cursor seats ($40/seat) and $600/mo in LLM API spend at 80% weekly adoption and 4.5 hours saved/week.",
  },
  {
    id: "benchmarks",
    label: "2026 Benchmark Thresholds",
    prompt:
      "Pull the 2026 enterprise AI ROI benchmarks from NullSeat and explain what separates a Bottom 63% Cost Center from a Top 6% High Performer.",
  },
];

export function McpSetupClient() {
  const [mcpEndpointUrl, setMcpEndpointUrl] = useState(`${DEFAULT_ORIGIN}/api/mcp`);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.origin && !window.location.origin.includes("localhost")) {
      setMcpEndpointUrl(`${window.location.origin}/api/mcp`);
    }
  }, []);

  const cursorConfigSnippet = JSON.stringify(
    {
      mcpServers: {
        nullseat: {
          url: mcpEndpointUrl,
        },
      },
    },
    null,
    2
  );

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const el = document.createElement("textarea");
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2200);
  };

  const handleOneClickConnect = (target: "claude" | "chatgpt") => {
    void handleCopy("endpoint", mcpEndpointUrl);
    if (target === "claude") {
      setToastMessage(
        "MCP URL copied! In Claude: click Add → Add custom connector → paste URL (Claude Pro/Team required)."
      );
    } else {
      setToastMessage(
        "MCP URL copied! In ChatGPT: click Add → Add custom MCP server → set Auth to 'No authentication' → paste URL."
      );
    }
    setTimeout(() => setToastMessage(null), 8000);
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-zinc-50 pb-20">
      {/* Hero & Endpoint Copy Box */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span>Remote MCP Server • Streamable HTTP • No Auth Required</span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            Connect NullSeat to Claude, ChatGPT, or Cursor
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            Audit your AI software and API spend conversationally. Plug NullSeat&apos;s stateless
            MCP endpoint into your AI client to calculate annual ghost spend, LLM overlap penalties,
            and 2026 enterprise ROI tiers in seconds.
          </p>

          {/* 1-Click Copy MCP Server URL Box */}
          <div className="mt-7 rounded-xl border border-zinc-200 bg-zinc-50/90 p-4 shadow-subtle sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600">
                <Plug className="h-3.5 w-3.5 text-zinc-900" />
                <span>Remote MCP Server URL</span>
              </div>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                Live • Stateless HTTP
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="flex-1 overflow-x-auto rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 font-mono text-xs text-zinc-950 sm:text-sm">
                {mcpEndpointUrl}
              </div>
              <button
                type="button"
                onClick={() => handleCopy("endpoint", mcpEndpointUrl)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 shadow-subtle transition hover:border-zinc-950 hover:bg-zinc-50 sm:text-sm"
              >
                {copiedId === "endpoint" ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700">Copied URL</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-zinc-500" />
                    <span>Copy MCP Server URL</span>
                  </>
                )}
              </button>
            </div>

            {/* 1-Click Direct Connectors */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-zinc-200/80 pt-4">
              <a
                href={CLAUDE_PLUGINS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleOneClickConnect("claude")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-subtle transition hover:bg-zinc-800 sm:text-sm"
              >
                <span>Open Claude Plugins →</span>
              </a>
              <a
                href={CHATGPT_PLUGINS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleOneClickConnect("chatgpt")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 shadow-subtle transition hover:border-zinc-950 hover:bg-zinc-50 sm:text-sm"
              >
                <span>Open ChatGPT Plugins →</span>
              </a>
              <span className="text-[11px] text-zinc-500">
                Copies the MCP URL automatically and jumps straight to the Plugins screen.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl space-y-10 px-4 pt-10 sm:px-6 lg:px-8">
        {/* 3-Step Client Setup Cards */}
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500">
                30-Second Setup
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950">
                Connect in 3 simple steps
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {/* Claude */}
            <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-950">Claude</h3>
                <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                  Pro / Max / Team
                </span>
              </div>
              <ol className="mt-4 space-y-3 text-xs leading-relaxed text-zinc-600">
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    1
                  </span>
                  <span>
                    Open <strong className="text-zinc-900">claude.ai/plugins</strong> and click the{" "}
                    <strong className="text-zinc-900">Add</strong> dropdown button.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    2
                  </span>
                  <span>
                    Select <strong className="text-zinc-900">Add custom connector</strong> (note:
                    grayed out on Claude Free plans).
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    3
                  </span>
                  <span>
                    Name it <strong className="text-zinc-900">NullSeat</strong>, paste the MCP
                    Server URL above, and click <strong className="text-zinc-900">Add</strong>.
                  </span>
                </li>
              </ol>
            </div>

            {/* ChatGPT */}
            <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-950">ChatGPT</h3>
                <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                  Plus / Business
                </span>
              </div>
              <ol className="mt-4 space-y-3 text-xs leading-relaxed text-zinc-600">
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    1
                  </span>
                  <span>
                    Open <strong className="text-zinc-900">chatgpt.com/plugins</strong> → click{" "}
                    <strong className="text-zinc-900">Add</strong> (top right) →{" "}
                    <strong className="text-zinc-900">Add custom MCP server</strong>.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    2
                  </span>
                  <span>
                    Enter Name <strong className="text-zinc-900">NullSeat</strong>, paste the URL,
                    and switch Authentication from <code className="font-mono">OAuth</code> to{" "}
                    <strong className="text-zinc-900">No authentication</strong>.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    3
                  </span>
                  <span>
                    Check the box, click <strong className="text-zinc-900">Create as a plugin</strong>
                    , then click <strong className="text-zinc-900">Connect NullSeat</strong> in the
                    next popup.
                  </span>
                </li>
              </ol>
            </div>

            {/* Cursor */}
            <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-950">Cursor</h3>
                <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                  mcp.json
                </span>
              </div>
              <ol className="mt-4 space-y-3 text-xs leading-relaxed text-zinc-600">
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    1
                  </span>
                  <span>
                    Open <strong className="text-zinc-900">Cursor Settings → MCP</strong>.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    2
                  </span>
                  <span>
                    Click <strong className="text-zinc-900">Add new global MCP server</strong> to
                    open <code className="font-mono text-[11px] text-zinc-900">mcp.json</code>.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-[10px] font-semibold text-white">
                    3
                  </span>
                  <span>Paste the JSON block below and save to activate both NullSeat tools.</span>
                </li>
              </ol>
            </div>
          </div>

          {/* Cursor / Generic JSON Config Snippet */}
          <div className="mt-5 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-100 shadow-subtle">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                <span>~/.cursor/mcp.json</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("cursor-json", cursorConfigSnippet)}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
              >
                {copiedId === "cursor-json" ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied JSON</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
              {cursorConfigSnippet}
            </pre>
          </div>
        </section>

        {/* Example Prompts */}
        <section>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h2 className="text-xl font-semibold tracking-tight text-zinc-950">
              Try these copy-paste prompts
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-600">
            Once connected, drop any of these directly into Claude, ChatGPT, or Cursor.
          </p>

          <div className="mt-4 space-y-3">
            {EXAMPLE_PROMPTS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-subtle sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <span className="inline-block rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                    {item.label}
                  </span>
                  <p className="mt-1.5 text-sm text-zinc-900">&ldquo;{item.prompt}&rdquo;</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.prompt)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition hover:border-zinc-950 hover:bg-zinc-50"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-zinc-500" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Exposed MCP Tools Reference */}
        <section>
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-zinc-700" />
            <h2 className="text-xl font-semibold tracking-tight text-zinc-950">
              Exposed MCP Tools
            </h2>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <code className="rounded bg-zinc-950 px-2 py-1 font-mono text-xs font-semibold text-white">
                audit_ai_spend
              </code>
              <p className="mt-3 text-xs leading-relaxed text-zinc-600">
                Audits a company&apos;s AI software and API spend to calculate annual burn, wasted
                ghost spend (idle + overlapping seats), realized ROI, payback period, 2026 benchmark
                tier, and a quantified Q1 action plan.
              </p>
              <p className="mt-3 font-mono text-[11px] text-zinc-500">
                Inputs: teamSize, department, tools[], monthlyApiSpend, CFO assumptions?
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/20 p-5 shadow-subtle">
              <div className="flex items-center justify-between gap-2">
                <code className="rounded bg-zinc-950 px-2 py-1 font-mono text-xs font-semibold text-white">
                  audit_billing_csv
                </code>
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-800">
                  Real Spend
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-600">
                Parses pasted Ramp, Brex, Stripe, Mercury, or Amex CSV statements to auto-detect
                25+ AI vendors &amp; API charges, normalize multi-month statements, flag duplicate
                LLMs, and compute exact ghost spend with zero manual entry.
              </p>
              <p className="mt-3 font-mono text-[11px] text-zinc-500">
                Inputs: csvContent, teamSize, department?, monthsCovered?
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle">
              <code className="rounded bg-zinc-950 px-2 py-1 font-mono text-xs font-semibold text-white">
                get_2026_ai_benchmarks
              </code>
              <p className="mt-3 text-xs leading-relaxed text-zinc-600">
                Returns 2026 enterprise AI adoption &amp; ROI cohorts (89% adoption, 37% EBIT
                impact, 6% high performers) with cited McKinsey &amp; Zylo benchmark sources and
                transparent CFO formulas.
              </p>
              <p className="mt-3 font-mono text-[11px] text-zinc-500">
                Inputs: none (read-only benchmark dataset + sources)
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA to Interactive Web Calculator */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-xl bg-zinc-950 p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-base font-semibold">
              Prefer the visual 15-second calculator &amp; PDF export?
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Run your numbers in the browser and download a boardroom-ready 1-page Q1 PDF.
            </p>
          </div>
          <Link
            href="/audit"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Open Web Calculator</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs text-white shadow-2xl no-print"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <div className="min-w-0 flex-1">
            <p className="font-medium leading-relaxed text-zinc-100">{toastMessage}</p>
            <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">
              {mcpEndpointUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="rounded p-0.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
