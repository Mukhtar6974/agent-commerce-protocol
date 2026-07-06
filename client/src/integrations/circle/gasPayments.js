export function estimateGasPaidInUsdc({ complexity = "standard", settlements = 1 } = {}) {
  const base = complexity === "batch" ? 0.0014 : complexity === "enterprise" ? 0.0011 : 0.0021;
  return {
    gasToken: "USDC",
    estimatedGasPaid: Number((base * Math.max(1, settlements)).toFixed(4)),
    perTransaction: Number(base.toFixed(4)),
    note: "Arc uses USDC as native gas. Native gas accounting uses 18 decimals; ERC-20 USDC settlement accounting uses 6 decimals.",
  };
}

