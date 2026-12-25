import { McpSetupClient } from "@/components/McpSetupClient";

export const metadata = {
  title: "Remote MCP Server Setup (Claude, ChatGPT, Cursor) — NullSeat",
  description:
    "Connect NullSeat's remote MCP server to Claude, ChatGPT, or Cursor to audit AI software burn, idle seats, and 2026 ROI benchmarks conversationally.",
};

export default function McpSetupPage() {
  return <McpSetupClient />;
}
