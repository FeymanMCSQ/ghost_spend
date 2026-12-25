import { AuditWorkspace } from "@/components/AuditWorkspace";

export const metadata = {
  title: "AI Spend & ROI Audit Calculator — GhostSpend",
  description:
    "Interactive B2B AI spend audit workspace. Calculate annual burn, ghost seats, overlapping LLMs, and realized ROI in real time.",
};

export default function AuditPage() {
  return <AuditWorkspace />;
}
