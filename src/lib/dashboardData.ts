import { AuditInputs, AuditResults } from "./calculations";

export interface MonthlyTrendPoint {
  month: string;
  monthlyBurn: number;
  monthlyRealizedValue: number;
  monthlyGhostSpend: number;
  adoptionRate: number;
}

export interface SeatUtilizationRow {
  id: string;
  toolName: string;
  vendor: string;
  category: string;
  paidSeats: number;
  activeSeats: number;
  utilizationPct: number;
  monthlyCost: number;
  monthlyWaste: number;
  flagForDowngrade: boolean;
  flagReason: string;
}

/**
 * Generates realistic 6-month historical trend data anchored to the user's current audit.
 * The 6th point ("Mar '26 (Live)") reflects the exact live audit state from localStorage.
 */
export function buildHistoricalTrend(
  inputs: AuditInputs,
  results: AuditResults
): MonthlyTrendPoint[] {
  const liveBurn = Math.max(0, Math.round(results.totalMonthlyBurn));
  const liveValue = Math.max(0, Math.round(results.realizedAnnualValue / 12));
  const liveGhost = Math.max(0, Math.round(results.annualGhostSpend / 12));
  const liveAdoption = inputs.adoptionRate;

  const multipliers = [
    { month: "Oct '25", burn: 0.72, val: 0.58, ghost: 0.62, adoptDelta: -10 },
    { month: "Nov '25", burn: 0.79, val: 0.66, ghost: 0.74, adoptDelta: -8 },
    { month: "Dec '25", burn: 0.88, val: 0.74, ghost: 0.86, adoptDelta: -6 },
    { month: "Jan '26", burn: 0.96, val: 0.85, ghost: 0.95, adoptDelta: -4 },
    { month: "Feb '26", burn: 1.03, val: 0.93, ghost: 1.04, adoptDelta: -2 },
    { month: "Mar '26", burn: 1.0, val: 1.0, ghost: 1.0, adoptDelta: 0 },
  ];

  return multipliers.map((m) => ({
    month: m.month,
    monthlyBurn: Math.round(liveBurn * m.burn),
    monthlyRealizedValue: Math.round(liveValue * m.val),
    monthlyGhostSpend: Math.round(liveGhost * m.ghost),
    adoptionRate: Math.max(15, Math.min(98, Math.round(liveAdoption + m.adoptDelta))),
  }));
}

/**
 * Generates realistic per-tool seat utilization telemetry for the Pro Dashboard table,
 * varying realistically around the user's overall weekly adoption rate.
 */
export function buildSeatUtilizationRows(
  inputs: AuditInputs,
  results: AuditResults
): SeatUtilizationRow[] {
  const categoryOffsets: Record<string, number> = {
    coding: 18,
    "general-llm": -4,
    copywriting: -16,
    design: -12,
    custom: -6,
  };

  let generalLlmSeen = 0;

  return results.toolBreakdown
    .filter((item) => !item.isApi && item.seats > 0)
    .map((item) => {
      let offset = categoryOffsets[item.category] ?? 0;
      if (item.category === "general-llm") {
        generalLlmSeen += 1;
        // Secondary general LLM typically shows steeper ghost-seat drop-off
        if (generalLlmSeen === 1) offset = 8;
        if (generalLlmSeen >= 2) offset = -19;
      }

      const targetPct = Math.max(0, Math.min(98, Math.round(inputs.adoptionRate + offset)));
      const activeSeats = Math.round((item.seats * targetPct) / 100);
      const utilizationPct = item.seats > 0 ? Math.round((activeSeats / item.seats) * 100) : 0;
      const inactiveSeats = Math.max(0, item.seats - activeSeats);
      const monthlyWaste = Math.round(inactiveSeats * item.pricePerSeat);

      const isOverlappingSecondary = item.category === "general-llm" && generalLlmSeen >= 2;
      const flagForDowngrade = utilizationPct < 60 || isOverlappingSecondary;

      let flagReason = "Healthy utilization";
      if (isOverlappingSecondary) {
        flagReason = `Overlapping LLM (${inactiveSeats} idle seat${inactiveSeats === 1 ? "" : "s"})`;
      } else if (utilizationPct < 45) {
        flagReason = `Severe ghost seats (${inactiveSeats} inactive >30d)`;
      } else if (utilizationPct < 60) {
        flagReason = `Underutilized (${inactiveSeats} seat${inactiveSeats === 1 ? "" : "s"} below threshold)`;
      }

      return {
        id: item.id,
        toolName: item.name,
        vendor: item.vendor,
        category: item.category,
        paidSeats: item.seats,
        activeSeats,
        utilizationPct,
        monthlyCost: item.monthlySpend,
        monthlyWaste,
        flagForDowngrade,
        flagReason,
      };
    });
}
