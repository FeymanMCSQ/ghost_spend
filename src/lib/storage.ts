import { AuditInputs, DEFAULT_AUDIT_INPUTS } from "./calculations";

const AUDIT_STORAGE_KEY = "ghostspend_audit_inputs_v1";
const REPORT_UNLOCKED_KEY = "ghostspend_report_unlocked_v1";
const WAITLIST_STORAGE_KEY = "ghostspend_waitlist_v1";

export function loadAuditInputs(): AuditInputs {
  if (typeof window === "undefined") return DEFAULT_AUDIT_INPUTS;
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return DEFAULT_AUDIT_INPUTS;
    const parsed = JSON.parse(raw) as Partial<AuditInputs>;
    if (!parsed || !Array.isArray(parsed.tools)) return DEFAULT_AUDIT_INPUTS;

    return {
      ...DEFAULT_AUDIT_INPUTS,
      ...parsed,
      tools: parsed.tools.map((t) => ({
        id: String(t.id),
        name: String(t.name),
        vendor: String(t.vendor ?? "Custom"),
        category: t.category ?? "custom",
        enabled: Boolean(t.enabled),
        seats: Math.max(0, Number(t.seats) || 0),
        pricePerSeat: Math.max(0, Number(t.pricePerSeat) || 0),
        isCustom: Boolean(t.isCustom),
      })),
    };
  } catch {
    return DEFAULT_AUDIT_INPUTS;
  }
}

export function saveAuditInputs(inputs: AuditInputs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(inputs));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetAuditInputs(): AuditInputs {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(AUDIT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return DEFAULT_AUDIT_INPUTS;
}

export interface ReportLeadState {
  unlocked: boolean;
  email?: string;
  skipped?: boolean;
}

export function loadReportLeadState(): ReportLeadState {
  if (typeof window === "undefined") return { unlocked: false };
  try {
    const raw = window.localStorage.getItem(REPORT_UNLOCKED_KEY);
    if (!raw) return { unlocked: false };
    return JSON.parse(raw) as ReportLeadState;
  } catch {
    return { unlocked: false };
  }
}

export function saveReportLeadState(state: ReportLeadState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REPORT_UNLOCKED_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export interface WaitlistEntry {
  email: string;
  companySize: string;
  source: string;
  createdAt: string;
}

export function saveWaitlistEntry(entry: WaitlistEntry): void {
  if (typeof window === "undefined") return;
  try {
    const existingRaw = window.localStorage.getItem(WAITLIST_STORAGE_KEY);
    const existing: WaitlistEntry[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.push(entry);
    window.localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore
  }
}
