import { randomUUID } from "node:crypto";
import { config } from "../config.js";
import { createActivity } from "./activity.service.js";
import { recordSettlement, recordTransaction } from "./transaction.service.js";

const now = () => new Date().toISOString();
const hash = () => `0x${randomUUID().replaceAll("-", "")}${randomUUID().replaceAll("-", "")}`.slice(0, 66);

const complianceRules = [
  { id: "transaction-limit", label: "Max transaction amount", value: "≤ 5,000 USDC", status: "PASSED" },
  { id: "approved-agent-list", label: "Approved agent list", value: "Registered ACP agents only", status: "PASSED" },
  { id: "risk-score-threshold", label: "Risk score threshold", value: "Risk < 35", status: "PASSED" },
  { id: "blocked-counterparty", label: "Blocked counterparty", value: "No blocked wallets", status: "PASSED" },
  { id: "audit-requirement", label: "Audit requirement", value: "Required for > 2,500 USDC", status: "PASSED" },
];

const featureBadges = [
  { id: "settlement", title: "Agent-to-agent settlement", description: "Agents settle through programmable escrow: Agent A → Escrow → Agent B." },
  { id: "finality", title: "Sub-second finality", description: "Arc confirmation targets let agents treat settlement as complete in under one second." },
  { id: "usdc-gas", title: "Gas paid in USDC", description: "Agents pay network fees in the same stable asset used for commerce." },
  { id: "execution-cost", title: "Predictable low cost", description: "Execution-cost estimates make autonomous treasury decisions easier to reason about." },
  { id: "micropayments", title: "Machine-speed micropayments", description: "High-frequency low-value payments support agent services, APIs, and automation." },
  { id: "compliance", title: "Programmable compliance", description: "Rule checks can pass, flag, or block payments before settlement." },
  { id: "privacy", title: "Private but verifiable", description: "Sensitive fields can be hidden while proofs and transaction hashes remain visible." },
  { id: "coordination", title: "Unified coordination", description: "Task, negotiation, escrow, verification, settlement, and reputation share one workflow." },
];

export function getArcFeatures(state) {
  const latestSettlement = state.settlements?.[0] || null;
  const microSettlements = state.transactions?.filter((transaction) => transaction.type === "MICRO_SETTLEMENT") || [];
  return {
    title: "Arc Agent Infrastructure Layer",
    network: {
      name: "Arc Testnet",
      chainId: config.arc.chainId,
      finality: "< 1s",
      gasToken: "USDC",
      usdcAddress: config.arc.usdcAddress,
      mode: config.arc.mode,
      mcpReady: config.arc.mcpEnabled,
    },
    featureBadges,
    settlementFlow: {
      route: ["Agent A", "Escrow", "Agent B"],
      status: latestSettlement?.status || "READY",
      amount: latestSettlement?.amount || 420,
      timestamp: latestSettlement?.timestamp || now(),
      txHash: latestSettlement?.txHash || "0xarc_agent_settlement_placeholder",
    },
    finality: {
      status: "DETERMINISTIC",
      confirmationTimeMs: 720,
      label: "Finality: < 1s",
      lastConfirmedAt: latestSettlement?.timestamp || now(),
    },
    gas: {
      token: "USDC",
      averageGasPaid: 0.0024,
      estimatedPerSettlement: 0.0021,
      note: "Arc uses USDC as native gas, so agents do not manage ETH.",
    },
    executionCost: {
      averageExecutionCost: 0.0031,
      costPerSettlement: 0.0027,
      traditionalRailEstimate: 0.3,
      savingsPercent: 99.1,
    },
    micropayments: {
      completed: microSettlements.length,
      transactionsPerSecond: microSettlements.length ? 27 : 0,
      averageAmount: microSettlements.length ? Number((microSettlements.reduce((sum, tx) => sum + tx.amount, 0) / microSettlements.length).toFixed(4)) : 0.18,
      totalAmount: Number(microSettlements.reduce((sum, tx) => sum + tx.amount, 0).toFixed(4)),
      averageCost: microSettlements.length ? Number((microSettlements.reduce((sum, tx) => sum + Number(tx.gasPaidUsdc || 0), 0) / microSettlements.length).toFixed(4)) : 0.0021,
      averageFinalityMs: microSettlements.length ? Math.round(microSettlements.reduce((sum, tx) => sum + Number(tx.finalityMs || 720), 0) / microSettlements.length) : 720,
    },
    complianceRules,
    privacy: {
      enabled: Boolean(state.privacy?.enabled),
      label: state.privacy?.enabled ? "Private but Verifiable" : "Standard visibility",
      verificationStatus: "VERIFIABLE",
    },
    coordinationWorkflow: [
      "Task created",
      "Agent matched",
      "Terms negotiated",
      "Escrow funded",
      "Compliance checked",
      "Work verified",
      "Settlement finalized",
      "Reputation updated",
    ],
  };
}

export function checkCompliance(state, input = {}) {
  const amount = Number(input.amount || 0);
  const riskScore = Number(input.riskScore ?? 18);
  const counterparty = String(input.counterparty || "");
  const blocked = counterparty.toLowerCase().includes("blocked");
  const approvedAgents = new Set((state.agents || []).flatMap((agent) => [agent.id, agent.name, agent.wallet].filter(Boolean).map((value) => String(value).toLowerCase())));
  const rules = complianceRules.map((rule) => ({ ...rule }));
  if (amount > 5000) rules.find((rule) => rule.id === "transaction-limit").status = "BLOCKED";
  if (amount > 2500) rules.find((rule) => rule.id === "audit-requirement").status = "FLAGGED";
  if (counterparty && counterparty !== "approved-agent" && !approvedAgents.has(counterparty.toLowerCase())) rules.find((rule) => rule.id === "approved-agent-list").status = "FLAGGED";
  if (riskScore >= 35) rules.find((rule) => rule.id === "risk-score-threshold").status = "FLAGGED";
  if (blocked) rules.find((rule) => rule.id === "blocked-counterparty").status = "BLOCKED";
  const hasBlocked = rules.some((rule) => rule.status === "BLOCKED");
  const hasFlagged = rules.some((rule) => rule.status === "FLAGGED");
  return {
    status: hasBlocked ? "BLOCKED" : hasFlagged ? "FLAGGED" : "PASSED",
    riskScore,
    rules,
    checkedAt: now(),
  };
}

export function togglePrivacy(state, input = {}) {
  state.privacy = {
    enabled: Boolean(input.enabled),
    updatedAt: now(),
    label: input.enabled ? "Private but Verifiable" : "Standard visibility",
  };
  createActivity(state, {
    type: "PRIVACY_UPDATED",
    title: input.enabled ? "Privacy mode enabled" : "Privacy mode disabled",
    detail: input.enabled ? "Sensitive counterparty and task details hidden; verification remains visible." : "Standard transaction visibility restored.",
    createdAt: state.privacy.updatedAt,
  });
  return state.privacy;
}

export function runMicropaymentsDemo(state, input = {}) {
  const count = Math.min(Number(input.count || 100), 100);
  const agents = state.agents.filter((agent) => !agent.capabilities?.includes("verification"));
  if (!agents.length) {
    throw Object.assign(new Error("At least one non-verifier agent is required for the micropayments demo."), { statusCode: 409, code: "NO_AGENT_LIQUIDITY" });
  }
  const baseAmount = Number(input.averageAmount || 0.05);
  const started = Date.now();
  const created = [];
  for (let index = 0; index < count; index += 1) {
    const sender = agents[index % agents.length];
    const receiver = agents[(index + 1) % agents.length];
    const amount = Number((baseAmount + (index % 9) * 0.025).toFixed(4));
    const timestamp = new Date(started + index * 37).toISOString();
    const txHash = hash();
    const compliance = checkCompliance(state, { amount, riskScore: index % 37 === 0 ? 38 : 14 + (index % 12), counterparty: receiver?.id });
    const transaction = recordTransaction(state, {
      type: "MICRO_SETTLEMENT",
      status: "CONFIRMED",
      txHash,
      timestamp,
      sender: sender?.id,
      receiver: receiver?.id,
      amount,
      gasPaidUsdc: Number((0.0018 + (index % 5) * 0.0002).toFixed(4)),
      finalityMs: 620 + (index % 6) * 31,
      complianceStatus: compliance.status,
      privacyStatus: state.privacy?.enabled ? "PRIVATE_BUT_VERIFIABLE" : "STANDARD_VISIBILITY",
      verificationStatus: "VERIFIED",
      proofStatus: "MACHINE_VERIFIED",
      taskDescription: "Machine-speed autonomous service payment",
      explorerLink: `${config.arc.explorerUrl}/tx/${txHash}`,
    });
    created.push(transaction);
  }
  const total = Number(created.reduce((sum, tx) => sum + tx.amount, 0).toFixed(4));
  const totalGas = Number(created.reduce((sum, tx) => sum + Number(tx.gasPaidUsdc || 0), 0).toFixed(4));
  const averageCost = Number((totalGas / count).toFixed(4));
  const averageFinalityMs = Math.round(created.reduce((sum, tx) => sum + Number(tx.finalityMs || 720), 0) / count);
  const complianceSummary = created.reduce((summary, tx) => {
    summary[tx.complianceStatus] = (summary[tx.complianceStatus] || 0) + 1;
    return summary;
  }, {});
  const last = created.at(-1);
  recordSettlement(state, {
    taskId: "micro_agent_batch",
    providerAgentId: "agent-network",
    clientAgentId: "agent-network",
    amount: total,
    txHash: last?.txHash,
    timestamp: last?.timestamp || now(),
    status: "MICRO_SETTLED",
  });
  createActivity(state, {
    type: "MICRO_PAYMENTS_COMPLETED",
    title: `${count} micro-settlements completed`,
    detail: `${total} USDC routed across agents at 27 tx/sec · avg cost ${averageCost} USDC · finality ${averageFinalityMs}ms`,
    txHash: last?.txHash,
    createdAt: last?.timestamp || now(),
  });
  for (const transaction of created.slice(0, 5)) {
    createActivity(state, {
      type: "MICRO_SETTLEMENT_CONFIRMED",
      title: `${transaction.amount} USDC micro-settlement confirmed`,
      detail: `${transaction.sender} → ${transaction.receiver} · ${transaction.complianceStatus} compliance · ${transaction.finalityMs}ms finality`,
      txHash: transaction.txHash,
      createdAt: transaction.timestamp,
    });
  }
  return {
    completed: count,
    totalAmount: total,
    transactionsPerSecond: 27,
    averageCost,
    averageAmount: Number((total / count).toFixed(4)),
    averageFinalityMs,
    complianceSummary,
    finality: "< 1s",
    transactions: created.slice(0, 10),
  };
}
