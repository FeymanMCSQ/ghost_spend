import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "GhostSpend — B2B AI Spend & ROI Audit",
  description:
    "Audit your Q1 AI stack in 2 minutes. Spot ghost seats, overlapping LLM tools, and true hard-cost payback period against 2026 enterprise benchmarks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
