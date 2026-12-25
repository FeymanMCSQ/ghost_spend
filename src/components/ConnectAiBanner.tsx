"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Plug, X } from "lucide-react";

const DEFAULT_ORIGIN = (process.env.NEXT_PUBLIC_APP_URL || "https://nullseat.com").replace(
  /\/$/,
  ""
);
const CHATGPT_URL = "https://chatgpt.com";
const DISMISS_STORAGE_KEY = "nullseat_connect_ai_banner_dismissed";

function buildClaudeDeepLink(mcpUrl: string): string {
  return `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=NullSeat&connectorUrl=${encodeURIComponent(mcpUrl)}`;
}

export function ConnectAiBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [mcpUrl, setMcpUrl] = useState(`${DEFAULT_ORIGIN}/api/mcp`);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      if (window.location.origin && !window.location.origin.includes("localhost")) {
        setMcpUrl(`${window.location.origin}/api/mcp`);
      }
      if (window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Ignore storage access errors
    }
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const copyMcpUrl = async () => {
    try {
      await navigator.clipboard.writeText(mcpUrl);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = mcpUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 6000);
  };

  const handleConnectClick = (target: "claude" | "chatgpt") => {
    void copyMcpUrl();
    if (target === "claude") {
      showToast("Opening Claude with NullSeat pre-filled — just click Add!");
    } else {
      showToast("MCP URL copied! Open Plugins → Add custom MCP server and paste.");
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
  };

  return (
    <>
      {!dismissed && (
        <div className="border-b border-zinc-800 bg-zinc-950 text-white no-print">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:gap-4 lg:px-8">
            <div className="flex items-start gap-2.5 pr-6 lg:items-center lg:pr-0">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 lg:mt-0">
                <Plug className="h-3 w-3" />
              </span>
              <p className="text-xs leading-relaxed text-zinc-200">
                Prefer to chat instead of filling out forms?{" "}
                <span className="font-medium text-white">
                  Connect NullSeat to your AI and audit your stack in seconds.
                </span>
              </p>
            </div>

            <div className="flex w-full items-center justify-between gap-2 lg:w-auto lg:justify-end">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={buildClaudeDeepLink(mcpUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleConnectClick("claude")}
                  className="inline-flex items-center rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  Connect to Claude →
                </a>
                <a
                  href={CHATGPT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleConnectClick("chatgpt")}
                  className="inline-flex items-center rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800"
                >
                  Connect to ChatGPT →
                </a>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss Connect Your AI banner"
                className="ml-1 rounded-md p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs text-white shadow-2xl no-print"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <div className="min-w-0 flex-1">
            <p className="font-medium leading-relaxed text-zinc-100">{toastMessage}</p>
            <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">{mcpUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="rounded p-0.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
