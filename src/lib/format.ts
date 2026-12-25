export function formatCurrency(amount: number, options?: { compact?: boolean }): string {
  if (!Number.isFinite(amount)) return "$0";
  if (options?.compact && Math.abs(amount) >= 100000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatPercent(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "0%";
  const sign = value > 0 && decimals === -1 ? "+" : "";
  const fixed = decimals >= 0 ? value.toFixed(decimals) : Math.round(value).toString();
  return `${sign}${fixed}%`;
}

export function formatSignedPercent(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  const rounded = Math.round(value);
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

export function formatMultiple(value: number): string {
  if (!Number.isFinite(value)) return "0.0x";
  return `${value.toFixed(1)}x`;
}

export function formatPayback(months: number | null, hasActiveBurn = true): string {
  if (!hasActiveBurn) return "N/A";
  if (months === null) return "No payback";
  if (months === 0) return "Immediate";
  if (months > 36) return ">36 mo";
  return `${months.toFixed(1)} mo`;
}
