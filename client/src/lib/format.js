export const money = (value, compact = false) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: compact ? 1 : 2, notation: compact ? "compact" : "standard",
}).format(value || 0).replace("$", "$ ");

export const shortAddress = (address) => address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "—";

export const formatRelative = (date) => {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

