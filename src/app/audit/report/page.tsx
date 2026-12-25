import React, { Suspense } from "react";
import { ExecutiveReportClient } from "@/components/ExecutiveReportClient";

export const metadata = {
  title: "Q1 Executive AI Audit Report — GhostSpend",
  description:
    "Boardroom-ready 1-page Q1 AI Spend & ROI Executive Audit Report with PDF export and shareable summary.",
};

export default function AuditReportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-zinc-500">
          Loading Q1 Executive Audit Report...
        </div>
      }
    >
      <ExecutiveReportClient />
    </Suspense>
  );
}
