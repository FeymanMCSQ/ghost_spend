import React from "react";

interface NullSeatLogoProps {
  size?: number;
  className?: string;
}

/**
 * Crisp geometric NullSeat emblem:
 * Obsidian rounded tile + architectural white circle bisected by a precision rose slash (∅).
 */
export function NullSeatLogo({ size = 28, className = "" }: NullSeatLogoProps) {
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
      {/* Architectural Null Ring */}
      <circle cx="16" cy="16" r="7" stroke="#FAFAFA" strokeWidth="2.6" />
      {/* Precision Rose Cut Slash */}
      <path
        d="M10.2 21.8L21.8 10.2"
        stroke="#E11D48"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
