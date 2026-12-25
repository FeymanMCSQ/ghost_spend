"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { AuditResults } from "@/lib/calculations";
import { formatCurrency, formatPercent } from "@/lib/format";

interface AuditChartsProps {
  results: AuditResults;
}

interface ComparisonDatum {
  name: string;
  amount: number;
  fill: string;
  helper: string;
}

function CustomComparisonTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ComparisonDatum }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-card">
      <p className="text-xs font-semibold text-zinc-950">{item.name}</p>
      <p className="mt-0.5 font-mono text-sm font-semibold text-zinc-900 tabular-nums">
        {formatCurrency(item.amount)}/yr
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-500">{item.helper}</p>
    </div>
  );
}

export function AuditCharts({ results }: AuditChartsProps) {
  const comparisonData: ComparisonDatum[] = [
    {
      name: "Active Value",
      amount: Math.round(results.realizedAnnualValue),
      fill: "#059669", // emerald-600
      helper: "Realized hard-cost annual productivity return",
    },
    {
      name: "Active Spend",
      amount: Math.round(results.activeAnnualSpend),
      fill: "#18181b", // zinc-900
      helper: "Productive seat spend + LLM API usage",
    },
    {
      name: "Ghost Spend",
      amount: Math.round(results.annualGhostSpend),
      fill: "#e11d48", // rose-600
      helper: "Unused licenses + overlapping LLM penalty",
    },
  ];

  const maxToolBurn = Math.max(...results.toolBreakdown.map((t) => t.annualSpend), 1);

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      {/* Horizontal Comparison Chart */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle xl:col-span-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">
              Active Value vs. Active Spend vs. Ghost Spend
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Annualized financial comparison (USD)
            </p>
          </div>
          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600 tabular-nums">
            Annual
          </span>
        </div>

        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
              barCategoryGap="24%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e4e4e7"
              />
              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717a", fontSize: 11 }}
                tickFormatter={(v: number) => {
                  if (v === 0) return "$0";
                  if (v >= 10000) return `$${Math.round(v / 1000)}k`;
                  if (v >= 1000) return `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`;
                  return `$${Math.round(v)}`;
                }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={88}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#18181b", fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip
                cursor={{ fill: "#f4f4f5" }}
                content={<CustomComparisonTooltip />}
              />
              <Bar dataKey="amount" radius={[0, 6, 6, 0]} maxBarSize={30}>
                {comparisonData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-zinc-100 pt-3 text-[11px] text-zinc-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
            Realized Value
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-zinc-900" />
            Active Spend
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-600" />
            Ghost Spend
          </span>
        </div>
      </div>

      {/* Cost Breakdown by Tool (sorted highest to lowest burn) */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-subtle xl:col-span-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">
              Cost Breakdown by Tool
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Sorted highest to lowest annualized burn
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-zinc-900 tabular-nums">
            {formatCurrency(results.totalAnnualBurn)}/yr
          </span>
        </div>

        {results.toolBreakdown.length === 0 ? (
          <div className="mt-8 flex h-44 items-center justify-center rounded-lg border border-dashed border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
            Enable at least one tool or add API spend to view breakdown.
          </div>
        ) : (
          <div className="mt-4 space-y-3.5">
            {results.toolBreakdown.map((item) => {
              const widthPct = Math.max(4, (item.annualSpend / maxToolBurn) * 100);
              const ghostRatio =
                item.annualSpend > 0 ? (item.annualGhostSpend / item.annualSpend) * 100 : 0;

              return (
                <div key={item.id}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="min-w-0 truncate">
                      <span className="font-medium text-zinc-900">{item.name}</span>
                      <span className="ml-1.5 text-[11px] text-zinc-500 tabular-nums">
                        {item.isApi
                          ? "API usage"
                          : `${item.seats} seats × $${item.pricePerSeat}`}
                      </span>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <span className="font-semibold text-zinc-950">
                        {formatCurrency(item.annualSpend)}
                      </span>
                      <span className="ml-1.5 text-[11px] text-zinc-500">
                        ({formatPercent(item.shareOfBurn)})
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="flex h-full overflow-hidden rounded-full"
                      style={{ width: `${widthPct}%` }}
                    >
                      <div
                        className="h-full bg-zinc-900"
                        style={{ width: `${Math.max(0, 100 - ghostRatio)}%` }}
                      />
                      {ghostRatio > 0 && (
                        <div
                          className="h-full bg-rose-500"
                          style={{ width: `${ghostRatio}%` }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-500">
          <span>Dark bar = active spend • Rose segment = estimated idle seat waste</span>
        </div>
      </div>
    </div>
  );
}
