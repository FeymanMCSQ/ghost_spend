import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  AIToolItem,
  AuditInputs,
  calculateAudit,
  ToolCategory,
} from "@/lib/calculations";
import {
  formatCurrency,
  formatMultiple,
  formatPayback,
  formatPercent,
  formatSignedPercent,
} from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AUDIT_WEB_URL = `${(process.env.NEXT_PUBLIC_APP_URL || "https://nullseat.com").replace(/\/$/, "")}/audit`;

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function inferToolCategory(name: string, isGeneralLLM?: boolean): ToolCategory {
  if (isGeneralLLM === true) return "general-llm";
  const lower = name.toLowerCase();
  if (/\b(cursor|github copilot|copilot\s+dev|windsurf|codeium|tabnine|cody)\b/i.test(lower)) {
    return "coding";
  }
  if (
    isGeneralLLM !== false &&
    /\b(chatgpt|openai|claude|anthropic|gemini|perplexity|mistral|le chat|grok)\b/i.test(lower)
  ) {
    return "general-llm";
  }
  if (/\b(jasper|copy\.ai|writer|grammarly)\b/i.test(lower)) {
    return "copywriting";
  }
  if (/\b(midjourney|dall-e|runway|figma|canva|adobe firefly)\b/i.test(lower)) {
    return "design";
  }
  return "custom";
}

const auditInputSchema = z.object({
  teamSize: z
    .number()
    .int()
    .min(1)
    .describe("Total number of employees on the team (minimum 1)."),
  department: z
    .enum(["Engineering", "Marketing", "Sales", "Operations", "Agency/General"])
    .default("Agency/General")
    .describe("Primary department being audited."),
  tools: z
    .array(
      z.object({
        name: z.string().min(1).describe("AI tool name (e.g., ChatGPT Team, Claude Team, Cursor)."),
        seats: z.number().min(0).describe("Number of paid seats for this tool."),
        monthlyPricePerSeat: z
          .number()
          .min(0)
          .describe("Monthly subscription cost per seat in USD."),
        isGeneralLLM: z
          .boolean()
          .optional()
          .describe(
            "Set true for general-purpose LLM chat workspaces (e.g. ChatGPT, Claude) so NullSeat detects overlapping dual-LLM seat penalties."
          ),
      })
    )
    .default([])
    .describe("List of paid AI seat-based software subscriptions."),
  monthlyApiSpend: z
    .number()
    .min(0)
    .default(0)
    .describe("Monthly usage-based LLM API spend in USD (OpenAI, Anthropic, Gemini, Bedrock, etc.)."),
  adoptionRate: z
    .number()
    .min(0)
    .max(100)
    .default(55)
    .describe("Estimated weekly active seat adoption rate (0–100%). Default: 55%."),
  hoursSavedPerWeek: z
    .number()
    .min(0)
    .max(40)
    .default(2.5)
    .describe("Average hours saved per active user per week. Default: 2.5 hrs."),
  realizationFactor: z
    .number()
    .min(0)
    .max(100)
    .default(35)
    .describe(
      "CFO hard-cost realization factor (% of saved time converted into billable output or headcount savings, 0–100%). Default: 35%."
    ),
  blendedHourlyRate: z
    .number()
    .min(0)
    .default(65)
    .describe("Blended fully-loaded hourly rate in USD/hr. Default: $65/hr."),
});

const mcpHandler = createMcpHandler(
  (server) => {
    server.registerTool(
      "audit_ai_spend",
      {
        title: "Audit AI Software & API Spend",
        description:
          "Audits a company's AI software and API spend to calculate annual burn, wasted 'ghost spend' (idle/overlapping seats), realized ROI, payback period, 2026 McKinsey benchmark tier, and a quantified Q1 action plan.",
        inputSchema: auditInputSchema,
        annotations: {
          title: "Audit AI Software & API Spend",
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
      },
      async (args) => {
        const mappedTools: AIToolItem[] = args.tools.map((t, index) => ({
          id: `mcp-tool-${index}-${t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          name: t.name.trim(),
          vendor: t.name.split(/\s+/)[0] || "AI Vendor",
          category: inferToolCategory(t.name, t.isGeneralLLM),
          enabled: true,
          seats: Math.max(0, t.seats),
          pricePerSeat: Math.max(0, t.monthlyPricePerSeat),
          isCustom: true,
        }));

        const auditInputs: AuditInputs = {
          companyName: "",
          teamSize: args.teamSize,
          blendedHourlyRate: args.blendedHourlyRate,
          department: args.department,
          tools: mappedTools,
          monthlyApiSpend: args.monthlyApiSpend,
          adoptionRate: args.adoptionRate,
          hoursSavedPerWeek: args.hoursSavedPerWeek,
          realizationFactor: args.realizationFactor,
        };

        const results = calculateAudit(auditInputs);

        const structured = {
          summary: {
            annualGhostSpendUsd: Math.round(results.annualGhostSpend),
            monthlyGhostSpendUsd: Math.round(results.annualGhostSpend / 12),
            ghostSpendPercentOfBurn: Number(results.ghostSpendPercentOfBurn.toFixed(1)),
            totalAnnualBurnUsd: Math.round(results.totalAnnualBurn),
            totalMonthlyBurnUsd: Math.round(results.totalMonthlyBurn),
            realizedAnnualValueUsd: Math.round(results.realizedAnnualValue),
            netAnnualReturnUsd: Math.round(results.netAnnualReturn),
            roiMultiple: Number(results.roiMultiple.toFixed(2)),
            netRoiPercent: Math.round(results.netRoiPercent),
            paybackMonths:
              results.paybackMonths === null ? null : Number(results.paybackMonths.toFixed(1)),
            paybackLabel: formatPayback(results.paybackMonths, results.totalAnnualBurn > 0),
          },
          benchmark2026: {
            score: results.benchmarkScore,
            tierId: results.benchmarkTier.id,
            percentileLabel: results.benchmarkTier.percentileLabel,
            tierLabel: results.benchmarkTier.label,
            verdict: results.benchmarkTier.shortDescription,
          },
          wasteDiagnostics: {
            totalPaidSeats: results.totalPaidSeats,
            activeUsers: Math.round(results.activeUsers),
            idleSeats: results.unusedSeats,
            unusedSeatWasteUsd: Math.round(results.unusedSeatWaste),
            hasGeneralLlmOverlap: results.hasGeneralLlmOverlap,
            overlappingLlms: results.overlappingLlmNames,
            overlapSeats: results.overlapSeats,
            overlapPenaltyUsd: Math.round(results.overlapPenalty),
          },
          topRecommendations: results.recommendations.map((r, i) => ({
            rank: i + 1,
            priority: r.priority,
            category: r.category,
            title: r.title,
            detail: r.detail,
            annualImpactUsd: r.annualImpact,
            impactType: r.impactType,
          })),
          projectedAfterFixes: {
            projectedAnnualBurnUsd: Math.round(results.projectedBurnAfterFixes),
            projectedRoiMultiple: Number(results.projectedRoiMultipleAfterFixes.toFixed(2)),
          },
          exportPdfUrl: AUDIT_WEB_URL,
        };

        const markdownLines = [
          `## NullSeat Q1 2026 AI Spend Audit`,
          ``,
          `**2026 Benchmark Tier:** ${results.benchmarkTier.percentileLabel} — **${results.benchmarkTier.label}** (Score: ${results.benchmarkScore}/100)`,
          `**Annual Ghost Spend (Wasted Cash):** **${formatCurrency(results.annualGhostSpend)}/yr** (${formatCurrency(results.annualGhostSpend / 12)}/mo • ${formatPercent(results.ghostSpendPercentOfBurn)} of burn)`,
          ``,
          `### Financial Snapshot`,
          `- **Total Annual AI Burn:** ${formatCurrency(results.totalAnnualBurn)}/yr (${formatCurrency(results.totalMonthlyBurn)}/mo across ${results.totalPaidSeats} seats)`,
          `- **Realized Annual Value:** ${formatCurrency(results.realizedAnnualValue)}/yr (${Math.round(results.activeUsers)} active users @ ${args.realizationFactor}% hard-cost realization)`,
          `- **Net ROI:** ${formatMultiple(results.roiMultiple)} (${formatSignedPercent(results.netRoiPercent)})`,
          `- **Payback Period:** ${formatPayback(results.paybackMonths, results.totalAnnualBurn > 0)}`,
          ...(results.hasGeneralLlmOverlap
            ? [
                `- **LLM Overlap Alert:** ${results.overlapSeats} redundant seats detected across ${results.overlappingLlmNames.join(" + ")} (+${formatCurrency(results.overlapPenalty)}/yr overlap penalty)`,
              ]
            : []),
          ``,
          `### Top 3 Q1 Action Plan Cuts`,
          ...(results.recommendations.length > 0
            ? results.recommendations.map(
                (r, idx) =>
                  `${idx + 1}. **[${r.priority} • ${r.category}]** ${r.title} — ${r.detail}`
              )
            : [
                `No active AI spend detected. Add paid seats or monthly API spend to generate quantified Q1 cuts.`,
              ]),
          ...(results.projectedBurnAfterFixes < results.totalAnnualBurn
            ? [
                ``,
                `**Projected ROI after implementing cost cuts:** ${formatMultiple(results.projectedRoiMultipleAfterFixes)} (annual burn reduced to ${formatCurrency(results.projectedBurnAfterFixes)}/yr)`,
              ]
            : []),
          ``,
          `---`,
          `Export a boardroom-ready 1-page Q1 Executive PDF here: ${AUDIT_WEB_URL}`,
          ``,
          "```json",
          JSON.stringify(structured, null, 2),
          "```",
        ];

        return {
          content: [
            {
              type: "text" as const,
              text: markdownLines.join("\n"),
            },
          ],
          structuredContent: structured,
        };
      }
    );

    server.registerTool(
      "get_2026_ai_benchmarks",
      {
        title: "Get 2026 Enterprise AI ROI Benchmarks",
        description:
          "Returns the 2026 enterprise AI adoption and ROI benchmarks (89% adoption, 37% seeing EBIT impact, 6% high performers) and typical ghost-seat waste thresholds.",
        inputSchema: z.object({}),
        annotations: {
          title: "Get 2026 Enterprise AI ROI Benchmarks",
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
      },
      async () => {
        const benchmarks = {
          year: 2026,
          headline: "89% of companies use AI. Only 37% see bottom-line ROI.",
          marketStats: {
            enterpriseAdoptionPct: 89,
            seeingEbitImpactPct: 37,
            zeroBottomLineRoiPct: 63,
            highPerformersPct: 6,
          },
          tierDefinitions: [
            {
              tier: "Bottom 63% (Cost Center)",
              criteria: "Realized ROI < 1.2x OR ghost spend > 35% of annual AI burn.",
              scoreRange: "12–48 / 100",
            },
            {
              tier: "Middle 31% (Emerging ROI)",
              criteria: "1.2x–3.0x realized ROI with <= 35% ghost spend.",
              scoreRange: "52–78 / 100",
            },
            {
              tier: "Top 6% (High Performer)",
              criteria: "> 3.0x realized ROI AND > 75% weekly active seat utilization.",
              scoreRange: "81–98 / 100",
            },
          ],
          ghostSeatThresholds: {
            healthyMonthlyIdlePct: "< 15% idle seats",
            warningThresholdPct: "15%–35% idle seats (downgrade review recommended)",
            criticalWasteThresholdPct: "> 35% ghost spend (automatic Cost Center classification)",
            commonLeakSources: [
              "Overlapping general-purpose LLM subscriptions (ChatGPT Team + Claude Team for the same headcount)",
              "Paid seats left active for infrequent users (<1 session/week)",
              "Unrouted frontier API spend on routine classification/summarization tasks",
            ],
          },
          cfoDefaultAssumptions: {
            blendedHourlyRateUsd: 65,
            weeklyActiveAdoptionPct: 55,
            hoursSavedPerActiveUserPerWeek: 2.5,
            hardCostRealizationFactorPct: 35,
            workWeeksPerYear: 48,
          },
          auditCalculatorUrl: AUDIT_WEB_URL,
        };

        const summaryText = [
          `## 2026 Enterprise AI Adoption & ROI Benchmarks (NullSeat)`,
          ``,
          `- **89% Adoption:** Companies paying for recurring AI SaaS or LLM APIs in 2026.`,
          `- **37% Seeing EBIT Impact:** Organizations converting saved time into measurable margin or billable capacity (63% see zero bottom-line ROI).`,
          `- **6% High Performers:** Operators achieving **>3.0x realized ROI** and **>75% weekly active seat utilization**.`,
          ``,
          `### Ghost-Seat Waste Thresholds`,
          `- **Healthy:** <15% idle seats`,
          `- **Warning:** 15%–35% idle seats`,
          `- **Critical (Cost Center):** >35% ghost spend or <1.2x realized ROI`,
          ``,
          `Run a free 15-second stack audit & 1-page PDF export at ${AUDIT_WEB_URL}`,
          ``,
          "```json",
          JSON.stringify(benchmarks, null, 2),
          "```",
        ].join("\n");

        return {
          content: [
            {
              type: "text" as const,
              text: summaryText,
            },
          ],
          structuredContent: benchmarks,
        };
      }
    );
  },
  {
    serverInfo: {
      name: "NullSeat",
      version: "1.0.0",
    },
  }
);

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET(request: Request) {
  const response = await mcpHandler(request);
  return withCors(response);
}

export async function POST(request: Request) {
  // Normalize Accept header so JSON-only MCP clients don't hit 406 Not Acceptable
  const accept = request.headers.get("accept") || "";
  let normalizedRequest = request;
  if (!accept.includes("application/json") || !accept.includes("text/event-stream")) {
    const headers = new Headers(request.headers);
    headers.set("accept", "application/json, text/event-stream");
    normalizedRequest = new Request(request.url, {
      method: request.method,
      headers,
      body: await request.arrayBuffer(),
    });
  }
  const response = await mcpHandler(normalizedRequest);
  return withCors(response);
}

export async function DELETE(request: Request) {
  const response = await mcpHandler(request);
  return withCors(response);
}
