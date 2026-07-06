import { randomUUID } from "node:crypto";
import { config } from "../config.js";
import { createActivity } from "./activity.service.js";
import { checkCompliance } from "./arc-features.service.js";
import { recordSettlement, recordTransaction } from "./transaction.service.js";

const now = () => new Date().toISOString();
const hash = () => `0x${randomUUID().replaceAll("-", "")}${randomUUID().replaceAll("-", "")}`.slice(0, 66);
const walletFor = (index) => `0xacp${String(index + 1).padStart(37, "0")}`.slice(0, 42);

const roles = [
  ["Research Agent", "Scans task markets and identifies suitable opportunities.", "Scanning market"],
  ["Negotiation Agent", "Negotiates price, deadline, and escrow terms.", "Negotiating terms"],
  ["Execution Agent", "Coordinates work execution and proof generation.", "Executing task"],
  ["Verification Agent", "Reviews proof quality, risk, and completion evidence.", "Verifying proof"],
  ["Settlement Agent", "Finalizes escrow release and reputation updates.", "Settling payment"],
];

const lifecycle = ["Task Created", "Negotiation", "Escrow Locked", "Execution", "Verification", "Settlement", "Reputation Updated"];

function basePhase5() {
  return {
    startedAt: now(),
    enterprise: { running: false, agents: 0, settlements: 0, negotiations: 0, escrowContracts: 0, progress: 0 },
    communications: [
      { speaker: "ResearchAgent", message: "I found a suitable task.", channel: "market", timestamp: now() },
      { speaker: "NegotiationAgent", message: "I negotiated 120 USDC with escrow-first terms.", channel: "terms", timestamp: now() },
      { speaker: "VerificationAgent", message: "Proof accepted with low risk.", channel: "verification", timestamp: now() },
      { speaker: "SettlementAgent", message: "Settlement completed and reputation updated.", channel: "settlement", timestamp: now() },
    ],
    developerLogs: [],
    timelineCursor: 4,
  };
}

const ensurePhase5 = (state) => {
  state.phase5 ||= basePhase5();
  state.phase5.communications ||= basePhase5().communications;
  state.phase5.developerLogs ||= [];
  state.phase5.enterprise ||= basePhase5().enterprise;
  return state.phase5;
};

export function getPhase5State(state) {
  const phase5 = ensurePhase5(state);
  const treasuryBase = state.agents?.reduce((sum, agent) => sum + Number(agent.treasury || 0), 0) || 6200;
  const locked = state.tasks?.filter((task) => task.escrow?.status === "LOCKED").reduce((sum, task) => sum + Number(task.budget || 0), 0) || 1850;
  const completedTasks = state.tasks?.filter((task) => task.status === "COMPLETED").length || 1;
  const verificationSuccess = Math.min(99, Math.round(84 + completedTasks * 2));

  const orchestrationAgents = roles.map(([name, responsibility, stateLabel], index) => ({
    id: `phase5_${name.toLowerCase().replaceAll(" ", "_")}`,
    name,
    responsibility,
    wallet: state.agents?.[index % Math.max(1, state.agents.length)]?.wallet || walletFor(index),
    treasury: Number((treasuryBase / 5 + index * 210).toFixed(2)),
    reputation: Math.min(99, 88 + index),
    currentTask: lifecycle[Math.min(index + 1, lifecycle.length - 1)],
    confidenceScore: 91 + index,
    currentState: stateLabel,
    uptime: `${99.9 - index * 0.03}%`,
  }));

  const decisions = [
    { agent: "Research Agent", whyChosen: "Highest skill overlap with open market-intelligence tasks.", confidence: 94, riskScore: 12, expectedCost: 0.006, expectedReward: 120 },
    { agent: "Negotiation Agent", whyChosen: "Counterparty has strong reputation and accepts escrow-first settlement.", confidence: 91, riskScore: 18, expectedCost: 0.004, expectedReward: 18 },
    { agent: "Execution Agent", whyChosen: "Available workload window and strongest delivery history.", confidence: 93, riskScore: 15, expectedCost: 0.009, expectedReward: 120 },
    { agent: "Verification Agent", whyChosen: "Independent verifier with low false-positive history.", confidence: 96, riskScore: 9, expectedCost: 0.003, expectedReward: 4 },
    { agent: "Settlement Agent", whyChosen: "Escrow is verified, compliance passed, and finality target is under one second.", confidence: 97, riskScore: 7, expectedCost: 0.002, expectedReward: 0 },
  ];

  const treasury = orchestrationAgents.map((agent, index) => ({
    agent: agent.name,
    availableBalance: Number((agent.treasury * 0.62).toFixed(2)),
    lockedEscrow: Number((agent.treasury * 0.18).toFixed(2)),
    incomingRevenue: Number((160 + index * 34).toFixed(2)),
    outgoingPayments: Number((42 + index * 11).toFixed(2)),
    allocation: [
      { name: "Operations", value: 38 + index },
      { name: "Escrow reserve", value: 27 },
      { name: "USDC gas", value: 10 },
      { name: "Growth", value: 25 - index },
    ],
  }));

  const health = {
    tps: phase5.enterprise.running ? 42 : 27,
    settlementLatencyMs: phase5.enterprise.running ? 640 : 720,
    escrowTVL: Number((locked + phase5.enterprise.escrowContracts * 120).toFixed(2)),
    trustIndex: 92,
    verificationSuccessRate: verificationSuccess,
    protocolHealth: phase5.enterprise.running ? "Scaling" : "Operational",
    agentUptime: "99.91%",
  };

  const timeline = lifecycle.map((stage, index) => ({
    stage,
    status: index < phase5.timelineCursor ? "COMPLETE" : index === phase5.timelineCursor ? "ACTIVE" : "PENDING",
    timestamp: index <= phase5.timelineCursor ? new Date(Date.now() - (lifecycle.length - index) * 920).toISOString() : null,
  }));

  const developerLogs = [
    { type: "API", message: "POST /api/demo/enterprise queued orchestration intent", timestamp: phase5.enterprise.updatedAt || now() },
    { type: "ARC", message: `Arc Testnet finality target < 1s · chain ${config.arc.chainId}`, timestamp: phase5.enterprise.updatedAt || now() },
    { type: "CIRCLE", message: "Circle USDC adapter reserved 6-decimal settlement payloads", timestamp: phase5.enterprise.updatedAt || now() },
    { type: "WALLET", message: "Agent wallet policies checked before escrow funding", timestamp: phase5.enterprise.updatedAt || now() },
    { type: "SETTLEMENT", message: `${phase5.enterprise.settlements || 24} settlement intents reconciled`, timestamp: phase5.enterprise.updatedAt || now() },
    { type: "COMPLIANCE", message: "Rules engine evaluated amount, risk, counterparty, and audit policies", timestamp: phase5.enterprise.updatedAt || now() },
    ...phase5.developerLogs,
  ].slice(0, 24);

  return {
    title: "Agent Operating System",
    orchestrationAgents,
    communications: phase5.communications.slice(0, 24),
    decisions,
    treasury,
    health,
    timeline,
    developerLogs,
    enterprise: phase5.enterprise,
    adapterBoundary: {
      arc: "Mock orchestration emits Arc-shaped settlement intents; Arc SDK/MCP can replace the executor.",
      circle: "Circle adapter boundary keeps USDC accounting modular for wallet, escrow, and payout flows.",
    },
  };
}

export function runEnterpriseDemo(state) {
  const phase5 = ensurePhase5(state);
  const startedAt = now();
  phase5.enterprise = {
    running: true,
    agents: 100,
    settlements: 1000,
    negotiations: 500,
    escrowContracts: 100,
    progress: 100,
    updatedAt: startedAt,
  };
  phase5.timelineCursor = lifecycle.length - 1;
  phase5.communications = [
    { speaker: "ResearchAgent", message: "100 agents scanned task liquidity and found enterprise settlement routes.", channel: "market", timestamp: startedAt },
    { speaker: "NegotiationAgent", message: "500 negotiations completed with escrow-first USDC terms.", channel: "terms", timestamp: startedAt },
    { speaker: "ExecutionAgent", message: "Execution workstreams assigned across the agent fleet.", channel: "execution", timestamp: startedAt },
    { speaker: "VerificationAgent", message: "Verification passed for settlement batch with low aggregate risk.", channel: "verification", timestamp: startedAt },
    { speaker: "SettlementAgent", message: "1000 settlement intents finalized and reputation graph updated.", channel: "settlement", timestamp: startedAt },
    ...phase5.communications,
  ].slice(0, 24);

  phase5.developerLogs = [
    { type: "API", message: "Enterprise demo created 100 agent orchestration slots", timestamp: startedAt },
    { type: "ARC", message: "Generated 1000 Arc settlement intents with USDC gas metadata", timestamp: startedAt },
    { type: "CIRCLE", message: "Circle USDC payment adapter simulated treasury reservations", timestamp: startedAt },
    { type: "WALLET", message: "Wallet policy checks passed for autonomous agent fleet", timestamp: startedAt },
    { type: "SETTLEMENT", message: "100 escrow contracts funded and reconciled", timestamp: startedAt },
    { type: "COMPLIANCE", message: "500 negotiation outcomes evaluated against policy rules", timestamp: startedAt },
  ];

  const totalAmount = 128_420;
  const txHash = hash();
  const compliance = checkCompliance(state, { amount: 120, riskScore: 16, counterparty: state.agents?.[0]?.id || "approved-agent" });
  for (let index = 0; index < 12; index += 1) {
    const tx = hash();
    recordTransaction(state, {
      type: "ENTERPRISE_SETTLEMENT",
      status: "CONFIRMED",
      txHash: tx,
      timestamp: new Date(Date.now() + index * 42).toISOString(),
      sender: `enterprise_agent_${String(index + 1).padStart(3, "0")}`,
      receiver: `enterprise_agent_${String(index + 2).padStart(3, "0")}`,
      amount: 118 + (index % 5) * 7,
      gasPaidUsdc: Number((0.002 + (index % 4) * 0.0002).toFixed(4)),
      finalityMs: 610 + (index % 5) * 26,
      complianceStatus: compliance.status,
      privacyStatus: state.privacy?.enabled ? "PRIVATE_BUT_VERIFIABLE" : "STANDARD_VISIBILITY",
      verificationStatus: "VERIFIED",
      proofStatus: "ENTERPRISE_VERIFIED",
      taskDescription: "Enterprise autonomous agent settlement batch",
      explorerLink: `${config.arc.explorerUrl}/tx/${tx}`,
    });
  }
  recordSettlement(state, {
    taskId: "enterprise_phase5_batch",
    providerAgentId: "enterprise_agent_fleet",
    clientAgentId: "enterprise_agent_fleet",
    amount: totalAmount,
    txHash,
    timestamp: startedAt,
    status: "ENTERPRISE_SETTLED",
  });

  for (const [type, title, detail] of [
    ["ENTERPRISE_DEMO_STARTED", "Enterprise demo started", "100 AI agents entered coordinated operating mode."],
    ["ORCHESTRATION_EVENT", "Multi-agent orchestration completed", "Research → negotiation → execution → verification → settlement executed."],
    ["NEGOTIATION_BATCH_COMPLETED", "500 negotiations completed", "Price, deadline, escrow, and settlement terms finalized."],
    ["ESCROW_BATCH_LOCKED", "100 escrow contracts locked", "USDC escrow agreements funded with Arc-shaped intents."],
    ["ENTERPRISE_SETTLEMENT_COMPLETED", "1000 settlements simulated", `${totalAmount.toLocaleString()} USDC settled across the enterprise agent fleet.`],
    ["REPUTATION_BATCH_UPDATED", "Reputation graph updated", "Agent trust scores adjusted after verified settlements."],
  ]) {
    createActivity(state, { type, title, detail, txHash, createdAt: startedAt });
  }

  return getPhase5State(state);
}
