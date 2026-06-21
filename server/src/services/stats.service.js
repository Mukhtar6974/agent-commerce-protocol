export function calculateStats(state) {
  const released = state.tasks.filter((task) => task.escrow.status === "RELEASED").reduce((sum, task) => sum + task.budget, 0);
  const locked = state.tasks.filter((task) => task.escrow.status === "LOCKED").reduce((sum, task) => sum + task.budget, 0);
  const disputed = state.tasks.filter((task) => task.escrow.status === "DISPUTED").reduce((sum, task) => sum + task.budget, 0);
  const completed = state.tasks.filter((task) => task.status === "COMPLETED").length;
  const averageReputation = state.agents.reduce((sum, agent) => sum + agent.reputation, 0) / Math.max(1, state.agents.length);
  const completionRate = state.tasks.length ? (completed / state.tasks.length) * 100 : 0;
  return {
    agents: state.agents.length,
    tasks: state.tasks.length,
    openTasks: state.tasks.filter((task) => task.status === "OPEN").length,
    activeEscrows: state.tasks.filter((task) => ["LOCKED", "DISPUTED"].includes(task.escrow.status)).length,
    totalVolume: released + locked + disputed,
    releasedVolume: released,
    lockedVolume: locked,
    disputedVolume: disputed,
    averageReputation: Number(averageReputation.toFixed(1)),
    completionRate: Number(completionRate.toFixed(1)),
    settlementSeries: [18, 26, 22, 39, 48, 44, 62, 71, 68, 86, 94, 112],
    reputationSeries: [82, 83, 84, 86, 87, 88, 90, 91, Number(averageReputation.toFixed(1))],
  };
}

