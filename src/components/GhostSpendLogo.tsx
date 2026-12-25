import React from "react";

interface GhostSpendLogoProps {
  size?: number;
  className?: string;
}

/**
 * Crisp geometric GhostSpend emblem:
 * Obsidian rounded tile, architectural white ghost ledger silhouette,
 * and a high-contrast rose ghost-spend alert indicator.
 */
export function GhostSpendLogo({ size = 28, className = "" }: GhostSpendLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill="#09090B" />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="6.25"
        stroke="#27272A"
        strokeWidth="1.5"
      />
      {/* Geometric Ghost Silhouette */}
      <path
        d="M9 15C9 10.8579 12.134 7.5 16 7.5C19.866 7.5 23 10.8579 23 15V23.5L20.3333 21.4L17.6667 23.5L16 22.1L14.3333 23.5L11.6667 21.4L9 23.5V15Z"
        fill="#FAFAFA"
      />
      {/* Ledger / Audit Eyes */}
      <rect x="12.5" y="13.2" width="2.2" height="3.2" rx="1.1" fill="#09090B" />
      <rect x="17.3" y="13.2" width="2.2" height="3.2" rx="1.1" fill="#09090B" />
      {/* High-contrast ghost-spend alert dot */}
      <circle cx="24.5" cy="7.5" r="3" fill="#E11D48" stroke="#09090B" strokeWidth="1.4" />
    </svg>
  );
}
