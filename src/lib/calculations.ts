export type Department =
  | "Engineering"
  | "Marketing"
  | "Sales"
  | "Operations"
  | "Agency/General";

export type ToolCategory =
  | "general-llm"
  | "coding"
  | "copywriting"
  | "design"
  | "custom";

export interface AIToolItem {
  id: string;
  name: string;
  vendor: string;
  category: ToolCategory;
  enabled: boolean;
  seats: number;
  pricePerSeat: number;
  isCustom?: boolean;
}

export interface AuditInputs {
  companyName: string;
  teamSize: number;
  blendedHourlyRate: number;
  department: Department;
  tools: AIToolItem[];
  monthlyApiSpend: number;
  /** Percentage 0–100 of paid seats actively used weekly */
  adoptionRate: number;
  /** Average hours saved per active user per week */
  hoursSavedPerWeek: number;
  /** Percentage 5–100 of saved hours converted into hard-cost/billable value */
  realizationFactor: number;
}

export type BenchmarkTierId = "cost-center" | "emerging-roi" | "high-performer";

export interface BenchmarkTier {
  id: BenchmarkTierId;
  label: string;
  percentileLabel: string;
  shortDescription: string;
  tone: "rose" | "amber" | "emerald";
}

export interface ToolBreakdownItem {
  id: string;
  name: string;
  vendor: string;
  category: ToolCategory;
  seats: number;
  pricePerSeat: number;
  monthlySpend: number;
  annualSpend: number;
  activeSeats: number;
  ghostSeats: number;
  annualGhostSpend: number;
  shareOfBurn: number;
  isApi?: boolean;
}

export interface ActionRecommendation {
  id: string;
  priority: "High" | "Medium";
  category: "Reclaim Waste" | "Eliminate Overlap" | "Optimize Spend" | "Unlock ROI";
  title: string;
  detail: string;
  annualImpact: number;
  impactType: "savings" | "value";
}

export interface AuditResults {
  monthlySeatSpend: number;
  annualSeatSpend: number;
  monthlyApiSpend: number;
  annualApiSpend: number;
  totalMonthlyBurn: number;
  totalAnnualBurn: number;
  totalPaidSeats: number;
  licensedUsers: number;
  activeUsers: number;
  unusedSeats: number;
  unusedSeatWaste: number;
  overlapSeats: number;
  overlapPenalty: number;
  hasGeneralLlmOverlap: boolean;
  overlappingLlmNames: string[];
  annualGhostSpend: number;
  ghostSpendPercentOfBurn: number;
  ghostSpendPercentOfSeats: number;
  activeAnnualSpend: number;
  realizedAnnualValue: number;
  grossTimeValue: number;
  netAnnualReturn: number;
  roiMultiple: number;
  netRoiPercent: number;
  paybackMonths: number | null;
  benchmarkScore: number;
  benchmarkTier: BenchmarkTier;
  toolBreakdown: ToolBreakdownItem[];
  recommendations: ActionRecommendation[];
  projectedBurnAfterFixes: number;
  projectedRoiMultipleAfterFixes: number;
}

export const DEPARTMENTS: Department[] = [
  "Engineering",
  "Marketing",
  "Sales",
  "Operations",
  "Agency/General",
];

export const DEFAULT_TOOLS: AIToolItem[] = [
  {
    id: "chatgpt-team",
    name: "ChatGPT Team / Enterprise",
    vendor: "OpenAI",
    category: "general-llm",
    enabled: true,
    seats: 32,
    pricePerSeat: 30,
  },
  {
    id: "claude-team",
    name: "Claude Team",
    vendor: "Anthropic",
    category: "general-llm",
    enabled: true,
    seats: 20,
    pricePerSeat: 30,
  },
  {
    id: "cursor-copilot",
    name: "Cursor / GitHub Copilot",
    vendor: "Anysphere / GitHub",
    category: "coding",
    enabled: true,
    seats: 16,
    pricePerSeat: 35,
  },
  {
    id: "jasper-copy",
    name: "Jasper / Copywriting AI",
    vendor: "Jasper",
    category: "copywriting",
    enabled: true,
    seats: 8,
    pricePerSeat: 49,
  },
  {
    id: "midjourney-design",
    name: "Midjourney / Design AI",
    vendor: "Midjourney",
    category: "design",
    enabled: false,
    seats: 6,
    pricePerSeat: 30,
  },
];

export const DEFAULT_AUDIT_INPUTS: AuditInputs = {
  companyName: "",
  teamSize: 40,
  blendedHourlyRate: 65,
  department: "Engineering",
  tools: DEFAULT_TOOLS,
  monthlyApiSpend: 1200,
  adoptionRate: 55,
  hoursSavedPerWeek: 2.5,
  realizationFactor: 35,
};

export const SAMPLE_AUDIT_INPUTS: AuditInputs = {
  companyName: "Northstar Digital (Sample Q1 Audit)",
  teamSize: 48,
  blendedHourlyRate: 75,
  department: "Agency/General",
  tools: [
    {
      id: "chatgpt-team",
      name: "ChatGPT Team / Enterprise",
      vendor: "OpenAI",
      category: "general-llm",
      enabled: true,
      seats: 42,
      pricePerSeat: 30,
    },
    {
      id: "claude-team",
      name: "Claude Team",
      vendor: "Anthropic",
      category: "general-llm",
      enabled: true,
      seats: 26,
      pricePerSeat: 30,
    },
    {
      id: "cursor-copilot",
      name: "Cursor / GitHub Copilot",
      vendor: "Anysphere / GitHub",
      category: "coding",
      enabled: true,
      seats: 18,
      pricePerSeat: 40,
    },
    {
      id: "jasper-copy",
      name: "Jasper / Copywriting AI",
      vendor: "Jasper",
      category: "copywriting",
      enabled: true,
      seats: 12,
      pricePerSeat: 49,
    },
    {
      id: "midjourney-design",
      name: "Midjourney / Design AI",
      vendor: "Midjourney",
      category: "design",
      enabled: true,
      seats: 10,
      pricePerSeat: 30,
    },
  ],
  monthlyApiSpend: 1850,
  adoptionRate: 52,
  hoursSavedPerWeek: 2.2,
  realizationFactor: 30,
};

export const DEPARTMENT_PLAYBOOKS: Record<
  Department,
  { workflowExample: string; targetRealization: number }
> = {
  Engineering: {
    workflowExample: "PR review automation, test generation, and spec-to-code templates",
    targetRealization: 48,
  },
  Marketing: {
    workflowExample: "campaign brief generation, paid-ad variant testing, and SEO production",
    targetRealization: 42,
  },
  Sales: {
    workflowExample: "account research dossiers, call-to-CRM summaries, and RFP drafting",
    targetRealization: 45,
  },
  Operations: {
    workflowExample: "SOP automation, vendor contract review, and weekly finance reconciliation",
    targetRealization: 44,
  },
  "Agency/General": {
    workflowExample: "client deliverable templates, research synthesis, and billable QA workflows",
    targetRealization: 50,
  },
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calculateAudit(inputs: AuditInputs): AuditResults {
  const teamSize = Math.max(1, Math.round(inputs.teamSize || 1));
  const hourlyRate = Math.max(0, inputs.blendedHourlyRate || 0);
  const adoptionRate = clamp(inputs.adoptionRate, 0, 100);
  const adoptionDecimal = adoptionRate / 100;
  const hoursSavedPerWeek = clamp(inputs.hoursSavedPerWeek, 0, 40);
  const realizationFactor = clamp(inputs.realizationFactor, 0, 100);
  const realizationDecimal = realizationFactor / 100;
  const monthlyApiSpend = Math.max(0, inputs.monthlyApiSpend || 0);

  const enabledTools = inputs.tools.filter((t) => t.enabled && t.seats > 0 && t.pricePerSeat >= 0);

  const monthlySeatSpend = enabledTools.reduce(
    (sum, tool) => sum + Math.max(0, tool.seats) * Math.max(0, tool.pricePerSeat),
    0
  );
  const annualSeatSpend = monthlySeatSpend * 12;
  const annualApiSpend = monthlyApiSpend * 12;
  const totalMonthlyBurn = monthlySeatSpend + monthlyApiSpend;
  const totalAnnualBurn = totalMonthlyBurn * 12;

  const totalPaidSeats = enabledTools.reduce((sum, tool) => sum + Math.max(0, tool.seats), 0);
  const licensedUsers = Math.min(teamSize, totalPaidSeats);
  const activeUsers = licensedUsers * adoptionDecimal;
  const unusedSeats = Math.round(totalPaidSeats * (1 - adoptionDecimal));

  // Unused seat waste
  const unusedSeatWaste = annualSeatSpend * (1 - adoptionDecimal);

  // Overlap penalty for multiple general LLMs (e.g., ChatGPT + Claude)
  const generalLlmTools = enabledTools
    .filter((t) => t.category === "general-llm")
    .sort((a, b) => b.seats - a.seats);

  const hasGeneralLlmOverlap = generalLlmTools.length >= 2;
  const overlappingLlmNames = hasGeneralLlmOverlap
    ? generalLlmTools.map((t) => t.name)
    : [];

  let overlapSeats = 0;
  let overlapPenalty = 0;

  if (hasGeneralLlmOverlap) {
    const totalGeneralSeats = generalLlmTools.reduce((sum, t) => sum + t.seats, 0);
    const secondaryTools = generalLlmTools.slice(1);
    const secondarySeats = secondaryTools.reduce((sum, t) => sum + t.seats, 0);
    const weightedSecondaryPrice =
      secondarySeats > 0
        ? secondaryTools.reduce((sum, t) => sum + t.seats * t.pricePerSeat, 0) / secondarySeats
        : 30;

    // Direct headcount overflow overlap, or 35% dual-licensing overlap when two general LLMs coexist
    const directOverflow = Math.max(0, totalGeneralSeats - teamSize);
    overlapSeats =
      directOverflow > 0
        ? directOverflow
        : Math.max(1, Math.round(secondarySeats * 0.35));

    // Apply only to active fraction so we never double-count seats already counted in unusedSeatWaste
    overlapPenalty = overlapSeats * weightedSecondaryPrice * 12 * adoptionDecimal;
  }

  const annualGhostSpend = Math.min(annualSeatSpend, unusedSeatWaste + overlapPenalty);
  const activeAnnualSpend = Math.max(0, totalAnnualBurn - annualGhostSpend);

  const ghostSpendPercentOfBurn =
    totalAnnualBurn > 0 ? (annualGhostSpend / totalAnnualBurn) * 100 : 0;
  const ghostSpendPercentOfSeats =
    annualSeatSpend > 0 ? (annualGhostSpend / annualSeatSpend) * 100 : 0;

  // Realized Annual Value = Active Users * Hours Saved/Wk * 48 weeks * Blended Hourly Rate * Realization Factor
  const grossTimeValue = activeUsers * hoursSavedPerWeek * 48 * hourlyRate;
  const realizedAnnualValue = grossTimeValue * realizationDecimal;

  const netAnnualReturn = realizedAnnualValue - totalAnnualBurn;
  const roiMultiple = totalAnnualBurn > 0 ? realizedAnnualValue / totalAnnualBurn : 0;
  const netRoiPercent =
    totalAnnualBurn > 0 ? ((realizedAnnualValue - totalAnnualBurn) / totalAnnualBurn) * 100 : 0;

  let paybackMonths: number | null = null;
  if (totalAnnualBurn > 0 && realizedAnnualValue > 0) {
    paybackMonths = totalAnnualBurn / (realizedAnnualValue / 12);
  }

  // 2026 Benchmark Tier & Score (0–100)
  const benchmarkTier = determineBenchmarkTier({
    roiMultiple,
    adoptionRate,
    ghostSpendPercent: ghostSpendPercentOfBurn,
    totalAnnualBurn,
  });

  const benchmarkScore = computeBenchmarkScore({
    roiMultiple,
    adoptionRate,
    ghostSpendPercent: ghostSpendPercentOfBurn,
    tierId: benchmarkTier.id,
    totalAnnualBurn,
  });

  // Cost breakdown by tool (sorted highest to lowest burn)
  const toolBreakdown: ToolBreakdownItem[] = enabledTools.map((tool) => {
    const monthlySpend = tool.seats * tool.pricePerSeat;
    const annualSpend = monthlySpend * 12;
    const toolActiveSeats = Math.round(tool.seats * adoptionDecimal);
    const toolGhostSeats = Math.max(0, tool.seats - toolActiveSeats);
    const toolGhostSpend = annualSpend * (1 - adoptionDecimal);

    return {
      id: tool.id,
      name: tool.name,
      vendor: tool.vendor,
      category: tool.category,
      seats: tool.seats,
      pricePerSeat: tool.pricePerSeat,
      monthlySpend,
      annualSpend,
      activeSeats: toolActiveSeats,
      ghostSeats: toolGhostSeats,
      annualGhostSpend: toolGhostSpend,
      shareOfBurn: totalAnnualBurn > 0 ? (annualSpend / totalAnnualBurn) * 100 : 0,
    };
  });

  if (monthlyApiSpend > 0) {
    toolBreakdown.push({
      id: "llm-api-spend",
      name: "LLM API Usage (OpenAI / Anthropic)",
      vendor: "Usage-Based API",
      category: "general-llm",
      seats: 0,
      pricePerSeat: 0,
      monthlySpend: monthlyApiSpend,
      annualSpend: annualApiSpend,
      activeSeats: 0,
      ghostSeats: 0,
      annualGhostSpend: 0,
      shareOfBurn: totalAnnualBurn > 0 ? (annualApiSpend / totalAnnualBurn) * 100 : 0,
      isApi: true,
    });
  }

  toolBreakdown.sort((a, b) => b.annualSpend - a.annualSpend);

  // Automated 3-step Action Plan (empty when stack has $0 active burn)
  const recommendations =
    totalAnnualBurn === 0
      ? []
      : buildActionPlan({
          inputs,
          enabledTools,
          generalLlmTools,
          unusedSeats,
          unusedSeatWaste,
          overlapSeats,
          overlapPenalty,
          annualApiSpend,
          adoptionRate,
          licensedUsers,
          hoursSavedPerWeek,
          hourlyRate,
          realizationFactor,
          toolBreakdown,
        });

  const totalSavingsFromFixes = Math.min(
    totalAnnualBurn,
    recommendations
      .filter((r) => r.impactType === "savings")
      .reduce((sum, r) => sum + r.annualImpact, 0)
  );

  const projectedBurnAfterFixes = Math.max(0, totalAnnualBurn - totalSavingsFromFixes);
  const projectedRoiMultipleAfterFixes =
    projectedBurnAfterFixes > 0 ? realizedAnnualValue / projectedBurnAfterFixes : 0;

  return {
    monthlySeatSpend,
    annualSeatSpend,
    monthlyApiSpend,
    annualApiSpend,
    totalMonthlyBurn,
    totalAnnualBurn,
    totalPaidSeats,
    licensedUsers,
    activeUsers,
    unusedSeats,
    unusedSeatWaste,
    overlapSeats,
    overlapPenalty,
    hasGeneralLlmOverlap,
    overlappingLlmNames,
    annualGhostSpend,
    ghostSpendPercentOfBurn,
    ghostSpendPercentOfSeats,
    activeAnnualSpend,
    realizedAnnualValue,
    grossTimeValue,
    netAnnualReturn,
    roiMultiple,
    netRoiPercent,
    paybackMonths,
    benchmarkScore,
    benchmarkTier,
    toolBreakdown,
    recommendations,
    projectedBurnAfterFixes,
    projectedRoiMultipleAfterFixes,
  };
}

function determineBenchmarkTier(params: {
  roiMultiple: number;
  adoptionRate: number;
  ghostSpendPercent: number;
  totalAnnualBurn: number;
}): BenchmarkTier {
  const { roiMultiple, adoptionRate, ghostSpendPercent, totalAnnualBurn } = params;

  if (totalAnnualBurn === 0) {
    return {
      id: "cost-center",
      label: "No Active Stack",
      percentileLabel: "Unscored",
      shortDescription: "Enable at least one AI subscription or API line item to benchmark your ROI.",
      tone: "amber",
    };
  }

  if (roiMultiple > 3 && adoptionRate > 75 && ghostSpendPercent <= 35) {
    return {
      id: "high-performer",
      label: "High Performer",
      percentileLabel: "Top 6%",
      shortDescription:
        "Elite capital efficiency: >3.0x realized ROI with disciplined >75% weekly seat utilization.",
      tone: "emerald",
    };
  }

  if (roiMultiple < 1.2 || ghostSpendPercent > 35) {
    return {
      id: "cost-center",
      label: "Cost Center",
      percentileLabel: "Bottom 63%",
      shortDescription:
        ghostSpendPercent > 35
          ? "High license waste (>35% ghost spend) is eroding bottom-line AI payback."
          : "Realized hard-cost return is below 1.2x; stack is currently a net drag on EBIT.",
      tone: "rose",
    };
  }

  return {
    id: "emerging-roi",
    label: "Emerging ROI",
    percentileLabel: "Middle 31%",
    shortDescription:
      "Positive realized return (1.2x–3.0x), with meaningful upside from seat hygiene and workflow standardization.",
    tone: "amber",
  };
}

function computeBenchmarkScore(params: {
  roiMultiple: number;
  adoptionRate: number;
  ghostSpendPercent: number;
  tierId: BenchmarkTierId;
  totalAnnualBurn: number;
}): number {
  const { roiMultiple, adoptionRate, ghostSpendPercent, tierId, totalAnnualBurn } = params;
  if (totalAnnualBurn === 0) return 0;

  const roiComponent = clamp((roiMultiple / 4.2) * 48, 0, 48);
  const adoptionComponent = clamp((adoptionRate / 100) * 32, 0, 32);
  const hygieneComponent = clamp(((100 - ghostSpendPercent) / 100) * 20, 0, 20);
  const raw = Math.round(roiComponent + adoptionComponent + hygieneComponent);

  if (tierId === "cost-center") {
    return clamp(raw, 12, 48);
  }
  if (tierId === "emerging-roi") {
    return clamp(raw, 52, 78);
  }
  return clamp(raw, 81, 98);
}

function buildActionPlan(ctx: {
  inputs: AuditInputs;
  enabledTools: AIToolItem[];
  generalLlmTools: AIToolItem[];
  unusedSeats: number;
  unusedSeatWaste: number;
  overlapSeats: number;
  overlapPenalty: number;
  annualApiSpend: number;
  adoptionRate: number;
  licensedUsers: number;
  hoursSavedPerWeek: number;
  hourlyRate: number;
  realizationFactor: number;
  toolBreakdown: ToolBreakdownItem[];
}): ActionRecommendation[] {
  const recommendations: ActionRecommendation[] = [];
  const {
    inputs,
    enabledTools,
    generalLlmTools,
    unusedSeats,
    unusedSeatWaste,
    overlapSeats,
    overlapPenalty,
    annualApiSpend,
    adoptionRate,
    licensedUsers,
    hoursSavedPerWeek,
    hourlyRate,
    realizationFactor,
    toolBreakdown,
  } = ctx;

  // Action 1: Reclaim Ghost Seats
  const topSeatTools = [...enabledTools]
    .sort((a, b) => b.seats * b.pricePerSeat - a.seats * a.pricePerSeat)
    .slice(0, 2);

  if (unusedSeats > 0 && unusedSeatWaste >= 300) {
    const toolNames =
      topSeatTools.length === 2
        ? `${shortToolName(topSeatTools[0].name)} & ${shortToolName(topSeatTools[1].name)}`
        : topSeatTools[0]
          ? shortToolName(topSeatTools[0].name)
          : "your AI stack";

    recommendations.push({
      id: "reclaim-ghost-seats",
      priority: unusedSeatWaste > 3000 ? "High" : "Medium",
      category: "Reclaim Waste",
      title: `Cut ${unusedSeats} unused seat${unusedSeats === 1 ? "" : "s"} across ${toolNames} to reclaim ${formatCompactUsd(unusedSeatWaste)}/yr immediately`,
      detail: `At ${adoptionRate}% weekly active adoption, ${unusedSeats} paid license${unusedSeats === 1 ? "" : "s"} show${unusedSeats === 1 ? "s" : ""} zero weekly usage. Downgrade inactive accounts to free/pay-as-you-go tiers before Q2 renewal locks.`,
      annualImpact: Math.round(unusedSeatWaste),
      impactType: "savings",
    });
  } else {
    const annualSeatsTotal = enabledTools.reduce((s, t) => s + t.seats * t.pricePerSeat * 12, 0);
    const governanceSavings = Math.round(Math.max(300, annualSeatsTotal * 0.08));
    recommendations.push({
      id: "auto-deprovision",
      priority: "Medium",
      category: "Reclaim Waste",
      title: `Enforce 30-day SSO auto-deprovisioning to protect ${formatCompactUsd(governanceSavings)}/yr in license drift`,
      detail: `Your current ${adoptionRate}% seat utilization is strong. Locking automated seat reclamation prevents quiet headcount turnover from creating ghost spend next quarter.`,
      annualImpact: governanceSavings,
      impactType: "savings",
    });
  }

  // Action 2: Eliminate General LLM Overlap OR Optimize API/Top Tool Spend
  if (generalLlmTools.length >= 2 && overlapSeats > 0) {
    const primary = shortToolName(generalLlmTools[0].name);
    const secondary = shortToolName(generalLlmTools[1].name);
    // Use incremental overlapPenalty (active portion only) so we never double-count idle seats already reclaimed in Action 1
    const incrementalOverlapSavings = Math.round(overlapPenalty);
    recommendations.push({
      id: "consolidate-llms",
      priority: "High",
      category: "Eliminate Overlap",
      title: `Consolidate ${overlapSeats} overlapping seat${overlapSeats === 1 ? "" : "s"} between ${primary} & ${secondary} to save an additional ${formatCompactUsd(incrementalOverlapSavings)}/yr`,
      detail: `Running parallel general-purpose LLM subscriptions splits prompt libraries and creates duplicate seat spend. Standardize general staff on ${primary} and reserve ${secondary} strictly for verified power users via API.`,
      annualImpact: incrementalOverlapSavings,
      impactType: "savings",
    });
  } else if (annualApiSpend >= 2400) {
    const apiSavings = Math.round(annualApiSpend * 0.32);
    recommendations.push({
      id: "optimize-api-routing",
      priority: "High",
      category: "Optimize Spend",
      title: `Route routine LLM API calls to tiered mini/cached models to trim ${formatCompactUsd(apiSavings)}/yr`,
      detail: `Your API line item is ${formatCompactUsd(annualApiSpend)}/yr. Enabling prompt caching and routing classification/extraction tasks to lower-cost models typically cuts token spend by 30–35% without quality loss.`,
      annualImpact: apiSavings,
      impactType: "savings",
    });
  } else {
    const highestBurn = toolBreakdown.find((t) => !t.isApi);
    const annualDiscountSavings = Math.round((highestBurn?.annualSpend ?? 0) * 0.16);
    recommendations.push({
      id: "renegotiate-annual-tier",
      priority: "Medium",
      category: "Optimize Spend",
      title: `Negotiate annual committed pricing on ${highestBurn ? shortToolName(highestBurn.name) : "core AI seats"} to recover ${formatCompactUsd(annualDiscountSavings)}/yr`,
      detail: `Once inactive seats are purged, shifting remaining verified active seats from monthly billing to annual enterprise terms typically captures 15–18% off list rates.`,
      annualImpact: annualDiscountSavings,
      impactType: "savings",
    });
  }

  // Action 3: Unlock Hard-Cost Realization / Adoption Lift
  const playbook = DEPARTMENT_PLAYBOOKS[inputs.department];
  const targetAdoption = Math.min(88, Math.max(adoptionRate + 15, 76));
  const targetRealization = Math.min(65, Math.max(realizationFactor + 12, playbook.targetRealization));

  const currentRealized =
    licensedUsers *
    (adoptionRate / 100) *
    hoursSavedPerWeek *
    48 *
    hourlyRate *
    (realizationFactor / 100);

  const improvedRealized =
    licensedUsers *
    (targetAdoption / 100) *
    hoursSavedPerWeek *
    48 *
    hourlyRate *
    (targetRealization / 100);

  const incrementalValue = Math.max(0, Math.round(improvedRealized - currentRealized));

  recommendations.push({
    id: "department-workflow-lift",
    priority: adoptionRate < 65 || realizationFactor < 40 ? "High" : "Medium",
    category: "Unlock ROI",
    title: `Deploy ${inputs.department} AI playbooks to lift realization to ${targetRealization}% (+${formatCompactUsd(incrementalValue)}/yr value)`,
    detail: `Focus enablement on ${playbook.workflowExample}. Lifting weekly adoption from ${adoptionRate}% to ${targetAdoption}% and converting saved time into measurable output moves your stack toward Top 6% ROI.`,
    annualImpact: incrementalValue,
    impactType: "value",
  });

  return recommendations;
}

function shortToolName(name: string): string {
  return name.split("/")[0].trim();
}

function formatCompactUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
