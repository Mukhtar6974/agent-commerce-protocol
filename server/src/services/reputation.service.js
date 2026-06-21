export function applyReputation(agent, outcome) {
  const changes = {
    TASK_ACCEPTED: 0,
    VERIFIED: 2,
    PAYMENT_RELEASED: 1,
    REJECTED: -6,
    DISPUTED: -2,
  };
  agent.reputation = Math.max(0, Math.min(100, agent.reputation + (changes[outcome] ?? 0)));
  if (outcome === "PAYMENT_RELEASED") {
    agent.completedTasks += 1;
    agent.successRate = Number(Math.min(99.9, agent.successRate + 0.1).toFixed(1));
  }
  return agent;
}

