"use client";

import React from "react";
import { BenchmarkTier } from "@/lib/calculations";
import { Award, TrendingUp, AlertTriangle } from "lucide-react";

interface TierBadgeProps {
  tier: BenchmarkTier;
  score?: number;
  size?: "sm" | "md";
}

export function TierBadge({ tier, score, size = "md" }: TierBadgeProps) {
  const toneClasses = {
    emerald:
      "border-emerald-200 bg-emerald-50 text-emerald-800",
    amber:
      "border-amber-200 bg-amber-50 text-amber-800",
    rose:
      "border-rose-200 bg-rose-50 text-rose-800",
  }[tier.tone];

  const Icon =
    tier.tone === "emerald"
      ? Award
      : tier.tone === "amber"
        ? TrendingUp
        : AlertTriangle;

  const sizeClasses =
    size === "sm"
      ? "px-2 py-0.5 text-xs gap-1"
      : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${toneClasses} ${sizeClasses}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{tier.percentileLabel}</span>
      <span className="opacity-50">•</span>
      <span className="font-semibold">{tier.label}</span>
      {typeof score === "number" && (
        <span className="ml-0.5 rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
          {score}/100
        </span>
      )}
    </span>
  );
}
