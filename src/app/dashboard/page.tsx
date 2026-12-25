import { ProDashboardClient } from "@/components/ProDashboardClient";

export const metadata = {
  title: "Pro Tracker Dashboard — GhostSpend",
  description:
    "Preview GhostSpend Pro: monthly AI burn vs. realized ROI trendlines, Stripe/card CSV upload, and seat downgrade flags.",
};

export default function DashboardPage() {
  return <ProDashboardClient />;
}
