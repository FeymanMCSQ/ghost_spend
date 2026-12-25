import test from "node:test";
import assert from "node:assert/strict";
import {
  AuditInputs,
  calculateAudit,
  DEFAULT_TOOLS,
} from "../src/lib/calculations";
import {
  buildHistoricalTrend,
  buildSeatUtilizationRows,
} from "../src/lib/dashboardData";
import { auditBillingCsv } from "../src/lib/csvAudit";

function cloneTools(
  overrides: Record<string, { enabled: boolean; seats?: number; pricePerSeat?: number }>
) {
  return DEFAULT_TOOLS.map((tool) => {
    const patch = overrides[tool.id];
    if (!patch) return { ...tool, enabled: false };
    return {
      ...tool,
      enabled: patch.enabled,
      seats: patch.seats ?? tool.seats,
      pricePerSeat: patch.pricePerSeat ?? tool.pricePerSeat,
    };
  });
}

function assertAllFiniteNumbers(obj: unknown, path = "root"): void {
  if (typeof obj === "number") {
    assert.equal(Number.isFinite(obj), true, `Expected finite number at ${path}, got ${obj}`);
    assert.equal(Object.is(obj, -0), false, `Unexpected -0 at ${path}`);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => assertAllFiniteNumbers(v, `${path}[${i}]`));
    return;
  }
  if (obj && typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      assertAllFiniteNumbers(val, `${path}.${key}`);
    }
  }
}

test("Profile A (Bloated Agency): high ghost spend, LLM overlap penalty, Cost Center, no double-counted cuts", () => {
  const inputs: AuditInputs = {
    companyName: "Bloated Agency",
    teamSize: 15,
    blendedHourlyRate: 75,
    department: "Agency/General",
    tools: cloneTools({
      "chatgpt-team": { enabled: true, seats: 15, pricePerSeat: 30 },
      "claude-team": { enabled: true, seats: 15, pricePerSeat: 30 },
      "jasper-copy": { enabled: true, seats: 5, pricePerSeat: 49 },
    }),
    monthlyApiSpend: 0,
    adoptionRate: 40,
    hoursSavedPerWeek: 2,
    realizationFactor: 35,
  };

  const results = calculateAudit(inputs);
  assertAllFiniteNumbers(results);

  // Burn: (15*30 + 15*30 + 5*49) * 12 = 1145 * 12 = 13740
  assert.equal(results.totalMonthlyBurn, 1145);
  assert.equal(results.totalAnnualBurn, 13740);

  // Unused waste: 13740 * 0.60 = 8244
  assert.equal(Math.round(results.unusedSeatWaste), 8244);

  // Overlap: 30 general seats - 15 team size = 15 overlap seats; active portion 40% -> 15 * 30 * 12 * 0.40 = 2160
  assert.equal(results.hasGeneralLlmOverlap, true);
  assert.equal(results.overlapSeats, 15);
  assert.equal(Math.round(results.overlapPenalty), 2160);
  assert.equal(Math.round(results.annualGhostSpend), 10404);

  // Realized value: 15 * 0.40 * 2 * 48 * 75 * 0.35 = 15120
  assert.equal(Math.round(results.realizedAnnualValue), 15120);
  assert.equal(results.benchmarkTier.id, "cost-center");
  assert.equal(results.benchmarkTier.percentileLabel, "Bottom 63%");

  // Projected burn after cuts must NOT double-count idle overlap seats (13740 - 10404 = 3336 -> ~4.5x ROI)
  assert.equal(results.projectedBurnAfterFixes, 3336);
  assert.ok(
    results.projectedRoiMultipleAfterFixes > 4.4 && results.projectedRoiMultipleAfterFixes < 4.6,
    `Expected realistic projected ROI (~4.5x), got ${results.projectedRoiMultipleAfterFixes}`
  );
});

test("Profile B (Lean Dev Team): >3x realized ROI, low ghost spend, Top 6% High Performer", () => {
  const inputs: AuditInputs = {
    companyName: "Lean Dev Team",
    teamSize: 8,
    blendedHourlyRate: 95,
    department: "Engineering",
    tools: cloneTools({
      "cursor-copilot": { enabled: true, seats: 8, pricePerSeat: 35 },
    }),
    monthlyApiSpend: 300,
    adoptionRate: 85,
    hoursSavedPerWeek: 5,
    realizationFactor: 50,
  };

  const results = calculateAudit(inputs);
  assertAllFiniteNumbers(results);

  // Burn: (8*35 + 300) * 12 = 580 * 12 = 6960
  assert.equal(results.totalAnnualBurn, 6960);
  // Ghost spend: (8*35*12) * 0.15 = 504
  assert.equal(Math.round(results.annualGhostSpend), 504);
  assert.equal(results.hasGeneralLlmOverlap, false);

  // Realized value: (8 * 0.85) * 5 * 48 * 95 * 0.50 = 77520
  assert.equal(Math.round(results.realizedAnnualValue), 77520);
  assert.ok(results.roiMultiple > 3, `Expected >3x ROI, got ${results.roiMultiple}`);
  assert.equal(results.benchmarkTier.id, "high-performer");
  assert.equal(results.benchmarkTier.percentileLabel, "Top 6%");
  assert.ok(results.benchmarkScore >= 81);

  // Action 2 optimizes API spend and should be categorized as "Optimize Spend"
  assert.equal(results.recommendations[1]?.category, "Optimize Spend");
});

test("Profile C (Micro Team): clean math, accurate payback, and custom tool addition", () => {
  const inputs: AuditInputs = {
    companyName: "Micro Team",
    teamSize: 3,
    blendedHourlyRate: 50,
    department: "Engineering",
    tools: cloneTools({
      "chatgpt-team": { enabled: true, seats: 3, pricePerSeat: 30 },
    }),
    monthlyApiSpend: 0,
    adoptionRate: 60,
    hoursSavedPerWeek: 1.5,
    realizationFactor: 35,
  };

  const results = calculateAudit(inputs);
  assertAllFiniteNumbers(results);

  assert.equal(results.totalAnnualBurn, 1080);
  assert.equal(Math.round(results.annualGhostSpend), 432);
  assert.equal(Math.round(results.realizedAnnualValue), 2268);
  assert.equal(Number(results.roiMultiple.toFixed(1)), 2.1);
  assert.ok(results.paybackMonths !== null && Math.abs(results.paybackMonths - 5.714) < 0.05);

  // Singular pluralization check on 1 idle seat
  assert.ok(results.recommendations[0]?.title.includes("1 unused seat "));
  assert.ok(results.recommendations[0]?.detail.includes("1 paid license shows"));

  // Add custom tool: Perplexity Pro (5 seats @ $20/seat)
  const withCustom: AuditInputs = {
    ...inputs,
    tools: [
      ...inputs.tools,
      {
        id: "custom-perplexity",
        name: "Perplexity Pro",
        vendor: "Custom Tool",
        category: "custom",
        enabled: true,
        seats: 5,
        pricePerSeat: 20,
        isCustom: true,
      },
    ],
  };

  const updated = calculateAudit(withCustom);
  assertAllFiniteNumbers(updated);
  assert.equal(updated.totalMonthlyBurn, 190);
  assert.equal(updated.totalAnnualBurn, 2280);

  // Dashboard trendline anchors exact live monthly burn ($190, not floored to $500)
  const trend = buildHistoricalTrend(withCustom, updated);
  assert.equal(trend[trend.length - 1].monthlyBurn, 190);

  // Seat utilization percentages always match activeSeats / paidSeats
  const rows = buildSeatUtilizationRows(withCustom, updated);
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.equal(row.utilizationPct, Math.round((row.activeSeats / row.paidSeats) * 100));
  }
});

test("Profile D (Zero / Edge Case): 0 seats, $0 API, 0% adoption returns graceful zeros with no NaN/Infinity", () => {
  const inputs: AuditInputs = {
    companyName: "",
    teamSize: 10,
    blendedHourlyRate: 65,
    department: "Operations",
    tools: cloneTools({}),
    monthlyApiSpend: 0,
    adoptionRate: 0,
    hoursSavedPerWeek: 0,
    realizationFactor: 35,
  };

  const results = calculateAudit(inputs);
  assertAllFiniteNumbers(results);

  assert.equal(results.totalMonthlyBurn, 0);
  assert.equal(results.totalAnnualBurn, 0);
  assert.equal(results.annualGhostSpend, 0);
  assert.equal(results.realizedAnnualValue, 0);
  assert.equal(results.roiMultiple, 0);
  assert.equal(results.netRoiPercent, 0);
  assert.equal(results.paybackMonths, null);
  assert.equal(results.benchmarkScore, 0);
  assert.equal(results.benchmarkTier.percentileLabel, "Unscored");
  assert.equal(results.recommendations.length, 0);
});

test("auditBillingCsv: detects AI vendors & API charges from corporate card CSV, ignores non-AI noise, flags LLM overlap", () => {
  const sampleCsv = [
    "Date,Merchant,Amount",
    "2026-01-03,OPENAI *CHATGPT TEAM,$750.00",
    "2026-01-04,UBER TRIP SAN FRANCISCO,$42.50",
    "2026-01-06,ANTHROPIC *CLAUDE TEAM,$600.00",
    "2026-01-09,OPENAI *API USAGE,$450.00",
    "2026-01-12,CURSOR ANYSPHERE INC,$400.00",
    "2026-01-15,STARBUCKS STORE 1029,$18.25",
  ].join("\n");

  const summary = auditBillingCsv({
    csvContent: sampleCsv,
    teamSize: 25,
    department: "Agency/General",
  });

  assert.equal(summary.totalRowsParsed, 6);
  assert.equal(summary.matchedAiTransactions, 4);
  assert.equal(summary.ignoredNonAiRows, 2);
  assert.equal(summary.dateRange.monthsCovered, 1);

  // Total monthly AI burn = 750 + 600 + 450 + 400 = $2,200/mo -> $26,400/yr
  assert.equal(summary.auditResults.totalMonthlyBurn, 2200);
  assert.equal(summary.auditResults.totalAnnualBurn, 26400);
  assert.equal(summary.auditResults.monthlyApiSpend, 450);

  // Should detect overlapping ChatGPT + Claude general LLM subscriptions
  assert.equal(summary.auditResults.hasGeneralLlmOverlap, true);
  assert.ok(summary.auditResults.annualGhostSpend > 0);
  assertAllFiniteNumbers(summary.auditResults);
});
