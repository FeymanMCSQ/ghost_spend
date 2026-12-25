import { jsPDF } from "jspdf";
import { AuditInputs, AuditResults } from "./calculations";
import {
  formatCurrency,
  formatMultiple,
  formatPayback,
  formatPercent,
  formatSignedPercent,
} from "./format";

/**
 * Generates a crisp, boardroom-ready 1-page Q1 Executive Audit PDF entirely client-side.
 * Uses pure vector text, borders, and bars for razor-sharp output on Letter/A4 pages.
 */
export function downloadExecutiveAuditPdf(inputs: AuditInputs, results: AuditResults): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter", // 612 x 792 pt
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 42;

  // Color palette (strictly zinc/slate + emerald/rose/amber)
  const zinc950: [number, number, number] = [9, 9, 11];
  const zinc700: [number, number, number] = [63, 63, 70];
  const zinc500: [number, number, number] = [113, 113, 122];
  const zinc200: [number, number, number] = [228, 228, 231];
  const zinc100: [number, number, number] = [244, 244, 245];
  const emerald700: [number, number, number] = [4, 120, 87];
  const emerald50: [number, number, number] = [236, 253, 245];
  const rose700: [number, number, number] = [190, 18, 60];
  const rose50: [number, number, number] = [255, 241, 242];
  const amber700: [number, number, number] = [180, 83, 9];
  const amber50: [number, number, number] = [255, 251, 235];

  // Top Header Bar with geometric GhostSpend mark
  doc.setFillColor(...zinc950);
  doc.roundedRect(margin, y - 6, 18, 18, 3.5, 3.5, "F");
  // Minimal white ghost mark inside obsidian tile
  doc.setFillColor(250, 250, 250);
  doc.circle(margin + 9, y + 1.5, 4.2, "F");
  doc.rect(margin + 4.8, y + 1.5, 8.4, 6.2, "F");
  doc.setFillColor(...zinc950);
  doc.circle(margin + 7.4, y + 2, 0.9, "F");
  doc.circle(margin + 10.6, y + 2, 0.9, "F");
  // Rose alert dot
  doc.setFillColor(225, 29, 72);
  doc.circle(margin + 15.2, y - 3.2, 2.0, "F");

  doc.setTextColor(...zinc950);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("GhostSpend", margin + 25, y + 6);

  doc.setTextColor(...zinc500);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const dateLabel = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  doc.text(`Q1 2026 Executive AI Spend & ROI Audit  |  Generated ${dateLabel}`, pageWidth - margin, y + 5, {
    align: "right",
  });

  y += 22;
  doc.setDrawColor(...zinc200);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Organization & Tier Header
  const orgTitle = inputs.companyName.trim() || `${inputs.department} Team (${inputs.teamSize} Seats)`;
  doc.setTextColor(...zinc950);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(orgTitle, margin, y);

  doc.setTextColor(...zinc500);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Department: ${inputs.department}  •  Team Size: ${inputs.teamSize}  •  Blended Rate: $${inputs.blendedHourlyRate}/hr  •  Weekly Adoption: ${inputs.adoptionRate}%`,
    margin,
    y + 15
  );

  // Tier Pill (right side)
  const tierBg =
    results.benchmarkTier.tone === "emerald"
      ? emerald50
      : results.benchmarkTier.tone === "rose"
        ? rose50
        : amber50;
  const tierFg =
    results.benchmarkTier.tone === "emerald"
      ? emerald700
      : results.benchmarkTier.tone === "rose"
        ? rose700
        : amber700;

  const badgeText = `${results.benchmarkTier.percentileLabel} • ${results.benchmarkTier.label} (${results.benchmarkScore}/100)`;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  const badgeW = doc.getTextWidth(badgeText) + 18;
  doc.setFillColor(...tierBg);
  doc.setDrawColor(...tierFg);
  doc.setLineWidth(0.6);
  doc.roundedRect(pageWidth - margin - badgeW, y - 12, badgeW, 20, 4, 4, "FD");
  doc.setTextColor(...tierFg);
  doc.text(badgeText, pageWidth - margin - badgeW / 2, y + 1, { align: "center" });

  y += 32;

  // 4 Executive KPI Cards
  const kpiGap = 10;
  const kpiWidth = (contentWidth - kpiGap * 3) / 4;
  const kpiHeight = 58;

  const kpis = [
    {
      label: "TOTAL ANNUAL BURN",
      value: formatCurrency(results.totalAnnualBurn),
      sub: `${formatCurrency(results.totalMonthlyBurn)}/mo across ${results.totalPaidSeats} seats`,
      color: zinc950,
    },
    {
      label: "ANNUAL GHOST SPEND",
      value: formatCurrency(results.annualGhostSpend),
      sub: `${formatPercent(results.ghostSpendPercentOfBurn)} of burn wasted`,
      color: results.annualGhostSpend > 0 ? rose700 : emerald700,
    },
    {
      label: "REALIZED ANNUAL VALUE",
      value: formatCurrency(results.realizedAnnualValue),
      sub: `${inputs.realizationFactor}% hard-cost realization`,
      color: emerald700,
    },
    {
      label: "NET ROI & PAYBACK",
      value: `${formatMultiple(results.roiMultiple)} (${formatSignedPercent(results.netRoiPercent)})`,
      sub: `Payback: ${formatPayback(results.paybackMonths, results.totalAnnualBurn > 0)}`,
      color: results.roiMultiple >= 1.2 ? emerald700 : rose700,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (kpiWidth + kpiGap);
    doc.setFillColor(...zinc100);
    doc.setDrawColor(...zinc200);
    doc.setLineWidth(0.7);
    doc.roundedRect(x, y, kpiWidth, kpiHeight, 5, 5, "FD");

    doc.setTextColor(...zinc500);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text(kpi.label, x + 9, y + 15);

    doc.setTextColor(...kpi.color);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.5);
    doc.text(kpi.value, x + 9, y + 34);

    doc.setTextColor(...zinc500);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(kpi.sub, x + 9, y + 48);
  });

  y += kpiHeight + 22;

  // Capital Efficiency Comparison Bars (Active Value vs Active Spend vs Ghost Spend)
  doc.setTextColor(...zinc950);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("Capital Efficiency Snapshot (Annualized)", margin, y);
  y += 14;

  const maxBarVal = Math.max(
    results.realizedAnnualValue,
    results.activeAnnualSpend,
    results.annualGhostSpend,
    1
  );
  const barRows = [
    {
      label: "Realized Annual Value",
      value: results.realizedAnnualValue,
      color: emerald700,
    },
    {
      label: "Active AI Spend",
      value: results.activeAnnualSpend,
      color: zinc700,
    },
    {
      label: "Ghost Spend (Unused + Overlap)",
      value: results.annualGhostSpend,
      color: rose700,
    },
  ];

  const barLabelWidth = 155;
  const barValueWidth = 72;
  const barTrackWidth = contentWidth - barLabelWidth - barValueWidth - 12;

  barRows.forEach((row) => {
    doc.setTextColor(...zinc700);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(row.label, margin, y + 9);

    doc.setFillColor(...zinc100);
    doc.roundedRect(margin + barLabelWidth, y, barTrackWidth, 12, 3, 3, "F");

    const filledW = Math.max(2, (row.value / maxBarVal) * barTrackWidth);
    doc.setFillColor(...row.color);
    doc.roundedRect(margin + barLabelWidth, y, filledW, 12, 3, 3, "F");

    doc.setTextColor(...zinc950);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(formatCurrency(row.value), pageWidth - margin, y + 9, { align: "right" });

    y += 20;
  });

  y += 12;

  // Tool Spend Breakdown Table
  doc.setTextColor(...zinc950);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("AI Stack Cost Breakdown (Highest to Lowest Burn)", margin, y);
  y += 10;

  // Table header
  doc.setFillColor(...zinc100);
  doc.rect(margin, y, contentWidth, 18, "F");
  doc.setTextColor(...zinc500);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("TOOL / LINE ITEM", margin + 8, y + 12);
  doc.text("SEATS", margin + 235, y + 12, { align: "right" });
  doc.text("MONTHLY", margin + 315, y + 12, { align: "right" });
  doc.text("ANNUAL BURN", margin + 405, y + 12, { align: "right" });
  doc.text("EST. GHOST", pageWidth - margin - 8, y + 12, { align: "right" });
  y += 18;

  const displayTools = results.toolBreakdown.slice(0, 6);
  displayTools.forEach((item, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(250, 250, 250);
      doc.rect(margin, y, contentWidth, 18, "F");
    }
    doc.setDrawColor(...zinc200);
    doc.setLineWidth(0.4);
    doc.line(margin, y + 18, pageWidth - margin, y + 18);

    doc.setTextColor(...zinc950);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.text(item.name.slice(0, 38), margin + 8, y + 12);
    doc.text(item.isApi ? "Usage" : String(item.seats), margin + 235, y + 12, { align: "right" });
    doc.text(formatCurrency(item.monthlySpend), margin + 315, y + 12, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text(formatCurrency(item.annualSpend), margin + 405, y + 12, { align: "right" });
    doc.setTextColor(...(item.annualGhostSpend > 0 ? rose700 : zinc500));
    doc.text(
      item.isApi ? "$0" : formatCurrency(item.annualGhostSpend),
      pageWidth - margin - 8,
      y + 12,
      { align: "right" }
    );
    y += 18;
  });

  y += 20;

  // Automated Executive Action Plan
  doc.setTextColor(...zinc950);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("Recommended Q1 Action Plan", margin, y);
  y += 12;

  results.recommendations.slice(0, 3).forEach((rec, index) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...zinc200);
    doc.setLineWidth(0.7);
    doc.roundedRect(margin, y, contentWidth, 46, 4, 4, "FD");

    doc.setTextColor(...zinc950);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    const titleLines = doc.splitTextToSize(`${index + 1}. ${rec.title}`, contentWidth - 18);
    doc.text(titleLines[0], margin + 10, y + 15);

    doc.setTextColor(...zinc700);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    const detailLines = doc.splitTextToSize(rec.detail, contentWidth - 20);
    doc.text(detailLines.slice(0, 2), margin + 10, y + 27);

    y += 53;
  });

  // Bottom Benchmark & Pro Upgrade Footer Banner
  const footerY = 716;
  doc.setFillColor(...zinc950);
  doc.roundedRect(margin, footerY, contentWidth, 42, 5, 5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("Want to track AI spend & ghost seats automatically every month?", margin + 14, footerY + 17);

  doc.setTextColor(212, 212, 216);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(
    "Upgrade to GhostSpend Pro ($39/mo) for Stripe/card CSV audits, Slack waste alerts, and department benchmarks.",
    margin + 14,
    footerY + 31
  );

  doc.save("ghostspend-q1-2026-ai-audit.pdf");
}

export function buildShareableSummaryText(inputs: AuditInputs, results: AuditResults): string {
  const org = inputs.companyName.trim() || `${inputs.department} Team (${inputs.teamSize} people)`;
  const lines = [
    `GhostSpend — Q1 2026 AI Spend & ROI Audit (${org})`,
    `--------------------------------------------------`,
    `2026 Benchmark: ${results.benchmarkTier.percentileLabel} — ${results.benchmarkTier.label} (${results.benchmarkScore}/100)`,
    `Total Annual AI Burn: ${formatCurrency(results.totalAnnualBurn)} (${formatCurrency(results.totalMonthlyBurn)}/mo)`,
    `Annual Ghost Spend (Waste): ${formatCurrency(results.annualGhostSpend)} (${formatPercent(results.ghostSpendPercentOfBurn)} of burn)`,
    `Realized Annual Value: ${formatCurrency(results.realizedAnnualValue)} (${inputs.realizationFactor}% hard-cost realization)`,
    `Net ROI: ${formatMultiple(results.roiMultiple)} (${formatSignedPercent(results.netRoiPercent)}) | Payback: ${formatPayback(results.paybackMonths, results.totalAnnualBurn > 0)}`,
    ``,
    `Top 3 Q1 Actions:`,
    ...results.recommendations.map((r, i) => `${i + 1}. ${r.title}`),
    ``,
    `Audited via GhostSpend — Benchmark your AI stack in 2 minutes.`,
  ];
  return lines.join("\n");
}
