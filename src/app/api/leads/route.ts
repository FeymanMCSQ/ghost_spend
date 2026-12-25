import { NextRequest, NextResponse } from "next/server";

type LeadSource = "pdf_gate" | "pro_waitlist";

interface LeadRequestBody {
  email?: unknown;
  source?: unknown;
  companySize?: unknown;
  annualBurn?: unknown;
  ghostSpend?: unknown;
  tier?: unknown;
  context?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function formatUsd(amount: number | undefined): string {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function toOptionalNumber(val: unknown): number | undefined {
  if (typeof val === "number" && Number.isFinite(val)) return Math.round(val);
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return Math.round(parsed);
  }
  return undefined;
}

function toOptionalString(val: unknown, maxLen = 120): string | undefined {
  if (typeof val !== "string") return undefined;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : undefined;
}

function buildWebhookMessage(lead: {
  email: string;
  source: LeadSource;
  companySize?: string;
  annualBurn?: number;
  ghostSpend?: number;
  tier?: string;
  context?: string;
  timestamp: string;
}): string {
  const sourceLabel = lead.source === "pro_waitlist" ? "Pro Waitlist ($39/mo)" : "Q1 PDF Audit Gate";
  const lines = [
    `🔥 **New GhostSpend Lead** — ${sourceLabel}`,
    `• **Email:** ${lead.email}`,
    `• **Source:** \`${lead.source}\`${lead.context ? ` (${lead.context})` : ""}`,
  ];

  if (lead.companySize) {
    lines.push(`• **Company Size:** ${lead.companySize}`);
  }
  if (typeof lead.annualBurn === "number") {
    lines.push(`• **Annual AI Burn:** ${formatUsd(lead.annualBurn)}/yr`);
  }
  if (typeof lead.ghostSpend === "number") {
    lines.push(`• **Annual Ghost Spend:** ${formatUsd(lead.ghostSpend)}/yr`);
  }
  if (lead.tier) {
    lines.push(`• **2026 Tier:** ${lead.tier}`);
  }
  lines.push(`• **Captured At:** ${lead.timestamp}`);

  return lines.join("\n");
}

export async function POST(request: NextRequest) {
  let body: LeadRequestBody;
  try {
    body = (await request.json()) as LeadRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return NextResponse.json(
      { error: "Please enter a valid work email address." },
      { status: 400 }
    );
  }

  const rawSource = body.source;
  if (rawSource !== "pdf_gate" && rawSource !== "pro_waitlist") {
    return NextResponse.json(
      { error: "Invalid lead source. Expected 'pdf_gate' or 'pro_waitlist'." },
      { status: 400 }
    );
  }

  const lead = {
    email: rawEmail,
    source: rawSource as LeadSource,
    companySize: toOptionalString(body.companySize, 80),
    annualBurn: toOptionalNumber(body.annualBurn),
    ghostSpend: toOptionalNumber(body.ghostSpend),
    tier: toOptionalString(body.tier, 80),
    context: toOptionalString(body.context, 80),
    timestamp: new Date().toISOString(),
  };

  const formattedMessage = buildWebhookMessage(lead);

  // Always emit structured log to Vercel server logs as durable audit trail
  console.log("[GhostSpend Lead]", JSON.stringify(lead));

  const webhookUrl = process.env.LEAD_WEBHOOK_URL?.trim();
  let webhookDelivered = false;

  if (webhookUrl) {
    try {
      const isDiscord =
        webhookUrl.includes("discord.com/api/webhooks") ||
        webhookUrl.includes("discordapp.com/api/webhooks");
      const isSlack = webhookUrl.includes("hooks.slack.com");

      const webhookPayload = isDiscord
        ? { content: formattedMessage }
        : isSlack
          ? { text: formattedMessage.replace(/\*\*/g, "*") }
          : {
              content: formattedMessage,
              text: formattedMessage.replace(/\*\*/g, "*"),
              lead,
            };

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(webhookPayload),
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        const responseText = await res.text().catch(() => "");
        console.error(
          `[GhostSpend Lead Webhook Error] HTTP ${res.status}: ${responseText.slice(0, 300)}`
        );
      } else {
        webhookDelivered = true;
      }
    } catch (err) {
      console.error("[GhostSpend Lead Webhook Exception]", err);
    }
  } else {
    console.info("[GhostSpend Lead] LEAD_WEBHOOK_URL is not set; logged to server output only.");
  }

  return NextResponse.json(
    {
      ok: true,
      webhookDelivered,
    },
    { status: 200 }
  );
}
