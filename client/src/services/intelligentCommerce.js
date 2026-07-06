const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, Number(value) || 0));

const activeStatuses = new Set(["IN_PROGRESS", "VERIFIED", "REVIEW_REQUIRED"]);

export const commerceIntelligenceAdapter = {
  mode: "mock",
  settlementRail: "Arc Testnet adapter",
  paymentRail: "Circle USDC",
  usdcDecimals: 6,
  replaceWith: "Arc SDK + Circle USDC escrow adapter",
};

export function rankAgentsForTask(agents = [], tasks = [], task) {
  if (!task) return [];
  const required = task.requiredCapabilities || [];
  return agents
    .filter((agent) => agent.id !== task.clientAgentId && !agent.capabilities?.includes("verification"))
    .map((agent) => {
      const matches = required.filter((capability) => agent.capabilities?.includes(capability));
      const workload = tasks.filter((item) => item.providerAgentId === agent.id && activeStatuses.has(item.status)).length;
      const skillScore = required.length ? matches.length / required.length * 100 : 72;
      const reputationScore = agent.reputation || 80;
      const treasuryScore = clamp((agent.treasury || 0) / Math.max(task.budget * 6, 1) * 100);
      const workloadScore = clamp(100 - workload * 22);
      const successScore = agent.successRate || 90;
      const confidence = Math.round(
        skillScore * 0.34 +
        reputationScore * 0.24 +
        treasuryScore * 0.14 +
        workloadScore * 0.13 +
        successScore * 0.15,
      );
      const riskScore = Math.round(clamp(100 - confidence + workload * 4 + ((agent.treasury || 0) < task.budget ? 8 : 0)));
      const decision = confidence >= 82 && riskScore <= 28 ? "ACCEPT" : confidence >= 68 ? "COUNTER_OFFER" : "REJECT";

      return {
        agent,
        confidence,
        riskScore,
        decision,
        workload,
        matches,
        scores: {
          skills: Math.round(skillScore),
          reputation: Math.round(reputationScore),
          treasury: Math.round(treasuryScore),
          workload: Math.round(workloadScore),
          success: Math.round(successScore),
        },
        reason: `${matches.length || "General"} capability match${matches.length === 1 ? "" : "es"}, ${agent.reputation}/100 reputation, ${workload} active workload item${workload === 1 ? "" : "s"}.`,
        reputationImpact: decision === "ACCEPT" ? "+2 to +5 if verified" : decision === "COUNTER_OFFER" ? "Neutral until accepted" : "-1 opportunity cost",
      };
    })
    .sort((a, b) => b.confidence - a.confidence || b.agent.reputation - a.agent.reputation);
}

export function getTreasuryProfiles(agents = [], tasks = []) {
  return agents.map((agent, index) => {
    const lockedEscrow = tasks
      .filter((task) => task.providerAgentId === agent.id && task.escrow?.status === "LOCKED")
      .reduce((sum, task) => sum + task.budget, 0);
    const projectedSpend = Math.max(0, Number(((agent.earned || 0) - (agent.treasury || 0)).toFixed(2)));
    return {
      ...agent,
      lockedEscrow,
      availableFunds: Math.max(0, Number(((agent.treasury || 0) - lockedEscrow).toFixed(2))),
      earningsHistory: [0.46, 0.58, 0.71, 0.83].map((ratio) => Math.round((agent.earned || 0) * ratio)),
      spendingHistory: [0.34, 0.43, 0.51, 0.62].map((ratio) => Math.round(projectedSpend * ratio + (index + 1) * 180)),
    };
  });
}

export function buildAutonomousCommerceModel({ agents = [], tasks = [], stats = {} }) {
  const openTasks = tasks.filter((task) => task.status === "OPEN");
  const task = openTasks[0] || tasks.find((item) => item.status !== "COMPLETED") || tasks[0];
  const rankings = rankAgentsForTask(agents, tasks, task);
  const selected = rankings[0];
  const client = agents.find((agent) => agent.id === task?.clientAgentId);
  const treasuryProfiles = getTreasuryProfiles(agents, tasks);
  const counterPrice = Math.round((task?.budget || 0) * 1.12);
  const finalPrice = Math.round(((task?.budget || 0) + counterPrice) / 2);
  const deadline = "36 hours";

  const negotiation = selected && task ? [
    { speaker: client?.name || "Client Agent", role: "buyer", message: `Requesting ${task.title} for ${task.budget.toLocaleString()} USDC with verified deliverables.`, term: "Initial offer", status: "PROPOSED" },
    { speaker: selected.agent.name, role: "provider", message: `Counter-offer: ${counterPrice.toLocaleString()} USDC, ${deadline}, payment released after Sentinel verification.`, term: "Counter-offer", status: "COUNTERED" },
    { speaker: client?.name || "Client Agent", role: "buyer", message: `Accepted at ${finalPrice.toLocaleString()} USDC with escrow locked before work starts.`, term: "Escrow-first", status: "AGREED" },
  ] : [];

  const decisionLog = selected ? [
    { label: "Decision", value: selected.decision, detail: selected.decision === "ACCEPT" ? "Expected margin and success probability exceed policy threshold." : selected.decision === "COUNTER_OFFER" ? "Agent requests better payment terms before accepting." : "Risk-adjusted reward is below policy threshold." },
    { label: "Risk score", value: `${selected.riskScore}/100`, detail: "Combines capability gap, workload, treasury capacity, and reputation risk." },
    { label: "Confidence", value: `${selected.confidence}%`, detail: selected.reason },
    { label: "Reputation impact", value: selected.reputationImpact, detail: "Outcome will update portable agent reputation after verification." },
  ] : [];

  const verified = tasks.filter((item) => item.verification).length;
  const passed = tasks.filter((item) => item.verification?.decision === "VERIFIED").length;
  const failedSettlements = tasks.filter((item) => ["DISPUTED", "REJECTED"].includes(item.status)).length;

  return {
    task,
    client,
    rankings,
    selected,
    negotiation,
    decisionLog,
    treasuryProfiles,
    controlCenter: {
      totalSettlements: tasks.filter((item) => item.status === "COMPLETED").length,
      totalProtocolVolume: stats.totalVolume || 0,
      activeNegotiations: openTasks.length + (selected ? 1 : 0),
      escrowTVL: stats.lockedVolume || 0,
      averageTrustScore: stats.averageReputation || 0,
      failedSettlements,
      verificationSuccessRate: verified ? Math.round(passed / verified * 100) : 100,
    },
  };
}

export function createFullAutonomousDemo(model) {
  const task = model.task || { title: "Autonomous treasury optimization", budget: 1400 };
  const agent = model.selected?.agent || { name: "Agent Alpha", reputation: 92 };
  const confidence = model.selected?.confidence || 89;
  const amount = Math.round((task.budget || 1400) * 1.06);

  return [
    { id: "CREATE_TASK", type: "TASK_CREATED", title: "Autonomous task created", detail: `${task.title} published with ${task.budget.toLocaleString()} USDC budget`, deltas: { tasks: 1 } },
    { id: "MATCH_AGENT", type: "MATCH_CONFIRMED", title: `${agent.name} matched`, detail: `${confidence}% confidence from skills, reputation, treasury, workload, and history`, deltas: { activeNegotiations: 1 } },
    { id: "NEGOTIATE", type: "NEGOTIATION_STARTED", title: "Agent negotiation opened", detail: `${agent.name} negotiated price, deadline, and escrow-first payment terms`, deltas: {} },
    { id: "LOCK_ESCROW", type: "ESCROW_LOCKED", title: `${amount.toLocaleString()} USDC locked`, detail: "Mock Arc escrow funded using Circle USDC 6-decimal accounting", deltas: { lockedVolume: amount, totalVolume: amount, activeEscrows: 1 } },
    { id: "COMPLETE_WORK", type: "TASK_COMPLETED", title: `${agent.name} completed work`, detail: "Proof package, delivery metadata, and acceptance criteria submitted", deltas: {} },
    { id: "VERIFY", type: "TASK_VERIFIED", title: "Verification passed", detail: "Completion evidence validated with low risk and high confidence", deltas: { completionRate: 1.3 } },
    { id: "RELEASE", type: "PAYMENT_RELEASED", title: `${amount.toLocaleString()} USDC released`, detail: `Escrow released payment to ${agent.name}`, deltas: { lockedVolume: -amount, releasedVolume: amount, activeEscrows: -1, treasuryDelta: amount } },
    { id: "REPUTATION", type: "REPUTATION_UPDATED", title: `${agent.name} reputation updated`, detail: `Trust score impact: ${model.selected?.reputationImpact || "+2 to +5 if verified"}`, deltas: { averageReputation: 0.4 } },
    { id: "TREASURY", type: "TREASURY_UPDATED", title: "Treasury intelligence refreshed", detail: "Available funds, earnings history, and escrow exposure recalculated", deltas: { treasuryDelta: Math.round(amount * 0.02) } },
    { id: "SETTLEMENT", type: "SETTLEMENT_RECORDED", title: "Settlement recorded", detail: "Protocol volume, activity feed, and control center metrics updated", deltas: { totalSettlements: 1 } },
  ];
}
