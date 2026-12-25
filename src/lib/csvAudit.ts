import {
  AIToolItem,
  AuditInputs,
  AuditResults,
  calculateAudit,
  Department,
  ToolCategory,
} from "./calculations";

export interface DetectedVendorSpend {
  vendorKey: string;
  name: string;
  category: ToolCategory;
  isApi: boolean;
  transactionCount: number;
  rawTotalUsd: number;
  normalizedMonthlyUsd: number;
  estimatedSeats: number;
  assumedPricePerSeat: number;
  sampleDescriptions: string[];
}

export interface CsvAuditSummary {
  totalRowsParsed: number;
  matchedAiTransactions: number;
  ignoredNonAiRows: number;
  dateRange: {
    start: string | null;
    end: string | null;
    monthsCovered: number;
  };
  detectedVendors: DetectedVendorSpend[];
  auditResults: AuditResults;
}

interface VendorRule {
  key: string;
  name: string;
  category: ToolCategory;
  isApi: boolean;
  assumedPricePerSeat: number;
  pattern: RegExp;
}

const VENDOR_RULES: VendorRule[] = [
  // Usage-based LLM APIs (checked before general seat subscriptions)
  {
    key: "openai-api",
    name: "OpenAI API",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\b(openai\s*\*?\s*api|openai\s+usage|platform\.openai)\b/i,
  },
  {
    key: "anthropic-api",
    name: "Anthropic API",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\b(anthropic\s*\*?\s*api|anthropic\s+console|claude\s+api)\b/i,
  },
  {
    key: "openrouter-api",
    name: "OpenRouter API",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\bopenrouter\b/i,
  },
  {
    key: "together-api",
    name: "Together AI API",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\btogether\.?ai\b/i,
  },
  {
    key: "groq-api",
    name: "Groq API",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\bgroq\b/i,
  },
  {
    key: "replicate-api",
    name: "Replicate API",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\breplicate\b/i,
  },
  {
    key: "bedrock-api",
    name: "AWS Bedrock",
    category: "general-llm",
    isApi: true,
    assumedPricePerSeat: 0,
    pattern: /\b(aws\s+bedrock|amazon\s+bedrock)\b/i,
  },

  // General-Purpose LLM Seat Subscriptions
  {
    key: "chatgpt",
    name: "ChatGPT Team / Enterprise",
    category: "general-llm",
    isApi: false,
    assumedPricePerSeat: 30,
    pattern: /\b(chatgpt|openai)\b/i,
  },
  {
    key: "claude",
    name: "Claude Team / Pro",
    category: "general-llm",
    isApi: false,
    assumedPricePerSeat: 30,
    pattern: /\b(claude\.ai|claude\s+team|claude\s+pro|anthropic)\b/i,
  },
  {
    key: "perplexity",
    name: "Perplexity Pro / Enterprise",
    category: "general-llm",
    isApi: false,
    assumedPricePerSeat: 20,
    pattern: /\bperplexity\b/i,
  },
  {
    key: "gemini",
    name: "Google Gemini Workspace",
    category: "general-llm",
    isApi: false,
    assumedPricePerSeat: 24,
    pattern: /\b(google\s+gemini|gemini\s+for\s+workspace|gemini\s+advanced)\b/i,
  },

  // Coding AI
  {
    key: "cursor",
    name: "Cursor",
    category: "coding",
    isApi: false,
    assumedPricePerSeat: 40,
    pattern: /\b(cursor\b|anysphere)\b/i,
  },
  {
    key: "github-copilot",
    name: "GitHub Copilot",
    category: "coding",
    isApi: false,
    assumedPricePerSeat: 19,
    pattern: /\b(github\s+copilot|copilot\s+business|copilot\s+enterprise)\b/i,
  },
  {
    key: "windsurf",
    name: "Windsurf / Codeium",
    category: "coding",
    isApi: false,
    assumedPricePerSeat: 30,
    pattern: /\b(windsurf|codeium)\b/i,
  },
  {
    key: "replit",
    name: "Replit",
    category: "coding",
    isApi: false,
    assumedPricePerSeat: 25,
    pattern: /\breplit\b/i,
  },
  {
    key: "v0",
    name: "v0 by Vercel",
    category: "coding",
    isApi: false,
    assumedPricePerSeat: 20,
    pattern: /\b(v0\.dev|vercel\s+v0)\b/i,
  },

  // Copywriting / Marketing / GTM AI
  {
    key: "jasper",
    name: "Jasper AI",
    category: "copywriting",
    isApi: false,
    assumedPricePerSeat: 49,
    pattern: /\bjasper(\.ai|\s+ai)?\b/i,
  },
  {
    key: "copyai",
    name: "Copy.ai",
    category: "copywriting",
    isApi: false,
    assumedPricePerSeat: 36,
    pattern: /\bcopy\.?ai\b/i,
  },
  {
    key: "writer",
    name: "Writer AI",
    category: "copywriting",
    isApi: false,
    assumedPricePerSeat: 18,
    pattern: /\bwriter\.com|writer\s+ai\b/i,
  },
  {
    key: "grammarly",
    name: "Grammarly Business",
    category: "copywriting",
    isApi: false,
    assumedPricePerSeat: 15,
    pattern: /\bgrammarly\b/i,
  },
  {
    key: "clay",
    name: "Clay",
    category: "custom",
    isApi: false,
    assumedPricePerSeat: 50,
    pattern: /\bclay\.com|clay\s+labs\b/i,
  },

  // Design / Audio / Video AI
  {
    key: "midjourney",
    name: "Midjourney",
    category: "design",
    isApi: false,
    assumedPricePerSeat: 30,
    pattern: /\bmidjourney\b/i,
  },
  {
    key: "elevenlabs",
    name: "ElevenLabs",
    category: "design",
    isApi: false,
    assumedPricePerSeat: 22,
    pattern: /\belevenlabs|eleven\s+labs\b/i,
  },
  {
    key: "runway",
    name: "Runway ML",
    category: "design",
    isApi: false,
    assumedPricePerSeat: 35,
    pattern: /\brunwayml|runway\s+ai\b/i,
  },
  {
    key: "heygen",
    name: "HeyGen",
    category: "design",
    isApi: false,
    assumedPricePerSeat: 29,
    pattern: /\bheygen\b/i,
  },
  {
    key: "descript",
    name: "Descript",
    category: "design",
    isApi: false,
    assumedPricePerSeat: 24,
    pattern: /\bdescript\b/i,
  },
  {
    key: "notion-ai",
    name: "Notion AI",
    category: "custom",
    isApi: false,
    assumedPricePerSeat: 10,
    pattern: /\bnotion\s+ai\b/i,
  },
];

/** RFC-4180 CSV / TSV line parser supporting quoted fields and escaped quotes */
function parseDelimitedText(raw: string): string[][] {
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return [];

  const firstLine = cleaned.split(/\r?\n/)[0] || "";
  const delimiter =
    firstLine.includes("\t") && !firstLine.includes(",") ? "\t" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);

  return rows;
}

function parseAmountUsd(val: string): number | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed) return null;

  // Reject values that look like dates (e.g., 2026-01-15 or 01/15/2026)
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(trimmed) || /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(trimmed)) {
    return null;
  }

  // Handle accounting negatives like ($450.00) or -$450.00
  const cleaned = trimmed
    .replace(/^\((.*)\)$/, "-$1")
    .replace(/[$,€£\s]/g, "")
    .replace(/USD$/i, "");

  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num === 0) return null;
  // Credit card exports often encode debits as negative or positive; take absolute spend
  return Math.abs(num);
}

function parseDateMs(val: string): number | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (trimmed.length < 6 || trimmed.length > 30) return null;
  if (!/\d{4}|\d{1,2}[/-]\d{1,2}/.test(trimmed)) return null;
  const ms = Date.parse(trimmed);
  if (!Number.isFinite(ms)) return null;
  const year = new Date(ms).getUTCFullYear();
  if (year < 2018 || year > 2035) return null;
  return ms;
}

export interface AuditBillingCsvOptions {
  csvContent: string;
  teamSize: number;
  department?: Department;
  monthsCoveredOverride?: number;
  adoptionRate?: number;
  hoursSavedPerWeek?: number;
  realizationFactor?: number;
  blendedHourlyRate?: number;
}

export function auditBillingCsv(options: AuditBillingCsvOptions): CsvAuditSummary {
  const rows = parseDelimitedText(options.csvContent);
  if (rows.length === 0) {
    const emptyResults = calculateAudit({
      companyName: "",
      teamSize: Math.max(1, options.teamSize),
      blendedHourlyRate: options.blendedHourlyRate ?? 65,
      department: options.department ?? "Agency/General",
      tools: [],
      monthlyApiSpend: 0,
      adoptionRate: options.adoptionRate ?? 55,
      hoursSavedPerWeek: options.hoursSavedPerWeek ?? 2.5,
      realizationFactor: options.realizationFactor ?? 35,
    });
    return {
      totalRowsParsed: 0,
      matchedAiTransactions: 0,
      ignoredNonAiRows: 0,
      dateRange: { start: null, end: null, monthsCovered: 1 },
      detectedVendors: [],
      auditResults: emptyResults,
    };
  }

  // Detect whether row 0 is a header row
  const firstRowLower = rows[0].map((c) => c.toLowerCase());
  const looksLikeHeader = firstRowLower.some((c) =>
    /\b(date|merchant|vendor|description|memo|amount|debit|charge|total|name)\b/.test(c)
  );

  let descCol = -1;
  let amountCol = -1;
  let dateCol = -1;
  const dataRows = looksLikeHeader ? rows.slice(1) : rows;

  if (looksLikeHeader) {
    descCol = firstRowLower.findIndex((c) =>
      /\b(merchant|vendor|description|memo|payee|name|line.?item)\b/.test(c)
    );
    amountCol = firstRowLower.findIndex((c) =>
      /\b(amount|debit|charge|total|cost|spend|usd|price)\b/.test(c)
    );
    dateCol = firstRowLower.findIndex((c) => /\b(date|posted|created|time)\b/.test(c));
  }

  const vendorMap = new Map<string, DetectedVendorSpend>();
  let matchedAiTransactions = 0;
  let ignoredNonAiRows = 0;
  let minDateMs = Infinity;
  let maxDateMs = -Infinity;

  for (const row of dataRows) {
    // Track date range across all rows
    if (dateCol >= 0 && row[dateCol]) {
      const ms = parseDateMs(row[dateCol]);
      if (ms !== null) {
        if (ms < minDateMs) minDateMs = ms;
        if (ms > maxDateMs) maxDateMs = ms;
      }
    } else {
      for (const cell of row) {
        const ms = parseDateMs(cell);
        if (ms !== null) {
          if (ms < minDateMs) minDateMs = ms;
          if (ms > maxDateMs) maxDateMs = ms;
          break;
        }
      }
    }

    const descriptionText =
      descCol >= 0 && row[descCol] ? row[descCol] : row.join(" ");

    let matchedRule: VendorRule | null = null;
    for (const rule of VENDOR_RULES) {
      if (rule.pattern.test(descriptionText)) {
        matchedRule = rule;
        break;
      }
    }

    if (!matchedRule) {
      ignoredNonAiRows++;
      continue;
    }

    // Extract spend amount
    let amount: number | null = null;
    if (amountCol >= 0 && row[amountCol]) {
      amount = parseAmountUsd(row[amountCol]);
    }
    if (amount === null) {
      // Fallback: find the rightmost valid numeric currency cell
      for (let idx = row.length - 1; idx >= 0; idx--) {
        if (idx === dateCol || idx === descCol) continue;
        const candidate = parseAmountUsd(row[idx]);
        if (candidate !== null) {
          amount = candidate;
          break;
        }
      }
    }

    if (amount === null || amount <= 0) {
      ignoredNonAiRows++;
      continue;
    }

    matchedAiTransactions++;

    const existing = vendorMap.get(matchedRule.key);
    if (existing) {
      existing.transactionCount += 1;
      existing.rawTotalUsd += amount;
      if (
        existing.sampleDescriptions.length < 2 &&
        !existing.sampleDescriptions.includes(descriptionText)
      ) {
        existing.sampleDescriptions.push(descriptionText.slice(0, 80));
      }
    } else {
      vendorMap.set(matchedRule.key, {
        vendorKey: matchedRule.key,
        name: matchedRule.name,
        category: matchedRule.category,
        isApi: matchedRule.isApi,
        transactionCount: 1,
        rawTotalUsd: amount,
        normalizedMonthlyUsd: amount,
        estimatedSeats: 0,
        assumedPricePerSeat: matchedRule.assumedPricePerSeat,
        sampleDescriptions: [descriptionText.slice(0, 80)],
      });
    }
  }

  // Determine months covered (prevents overcounting multi-month CSV statements)
  let monthsCovered = 1;
  if (
    typeof options.monthsCoveredOverride === "number" &&
    Number.isFinite(options.monthsCoveredOverride) &&
    options.monthsCoveredOverride > 0
  ) {
    monthsCovered = options.monthsCoveredOverride;
  } else if (Number.isFinite(minDateMs) && Number.isFinite(maxDateMs) && maxDateMs > minDateMs) {
    const days = (maxDateMs - minDateMs) / (1000 * 60 * 60 * 24);
    if (days > 40) {
      monthsCovered = Math.max(1, Math.round(days / 30.4));
    }
  }

  const detectedVendors: DetectedVendorSpend[] = [];
  const tools: AIToolItem[] = [];
  let monthlyApiSpend = 0;

  for (const vendor of vendorMap.values()) {
    const monthly = vendor.rawTotalUsd / monthsCovered;
    vendor.normalizedMonthlyUsd = Math.round(monthly * 100) / 100;

    if (vendor.isApi) {
      monthlyApiSpend += monthly;
    } else {
      const estSeats = Math.max(
        1,
        Math.round(monthly / Math.max(1, vendor.assumedPricePerSeat))
      );
      const effectivePricePerSeat = monthly / estSeats;
      vendor.estimatedSeats = estSeats;

      tools.push({
        id: `csv-${vendor.vendorKey}`,
        name: vendor.name,
        vendor: vendor.name,
        category: vendor.category,
        enabled: true,
        seats: estSeats,
        pricePerSeat: effectivePricePerSeat,
        isCustom: true,
      });
    }

    detectedVendors.push(vendor);
  }

  detectedVendors.sort((a, b) => b.normalizedMonthlyUsd - a.normalizedMonthlyUsd);

  const auditInputs: AuditInputs = {
    companyName: "",
    teamSize: Math.max(1, options.teamSize),
    blendedHourlyRate: options.blendedHourlyRate ?? 65,
    department: options.department ?? "Agency/General",
    tools,
    monthlyApiSpend: Math.round(monthlyApiSpend * 100) / 100,
    adoptionRate: options.adoptionRate ?? 55,
    hoursSavedPerWeek: options.hoursSavedPerWeek ?? 2.5,
    realizationFactor: options.realizationFactor ?? 35,
  };

  const auditResults = calculateAudit(auditInputs);

  return {
    totalRowsParsed: dataRows.length,
    matchedAiTransactions,
    ignoredNonAiRows,
    dateRange: {
      start: Number.isFinite(minDateMs) ? new Date(minDateMs).toISOString().slice(0, 10) : null,
      end: Number.isFinite(maxDateMs) ? new Date(maxDateMs).toISOString().slice(0, 10) : null,
      monthsCovered,
    },
    detectedVendors,
    auditResults,
  };
}
