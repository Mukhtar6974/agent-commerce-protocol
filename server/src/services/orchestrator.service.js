import { assert } from "../lib/errors.js";
import { createActivity } from "./activity.service.js";
import { acceptTask, completeTask, createTask, releasePayment } from "./task.service.js";

export async function runAutonomousDemo(state, preferredAgentId) {
  const candidates = preferredAgentId ? state.agents.filter((agent) => agent.id === preferredAgentId) : state.agents;
  const rankMatches = () => candidates
    .filter((agent) => !agent.capabilities.includes("verification"))
    .flatMap((agent) => state.tasks
      .filter((task) => task.status === "OPEN" && task.clientAgentId !== agent.id)
      .map((task) => ({ agent, task, fit: task.requiredCapabilities.filter((capability) => agent.capabilities.includes(capability)).length })))
    .filter((match) => match.fit > 0)
    .sort((a, b) => b.fit - a.fit || b.agent.reputation - a.agent.reputation || b.task.budget - a.task.budget);

  let ranked = rankMatches();
  if (!ranked.length && !preferredAgentId) {
    const provider = state.agents.find((agent) => !agent.capabilities.includes("verification"));
    const client = state.agents.find((agent) => agent.id !== provider?.id);
    assert(provider && client, 409, "At least two agents are required for autonomous execution", "INSUFFICIENT_AGENTS");
    createTask(state, {
      title: `Autonomous settlement demo ${Date.now()}`,
      description: "Reviewer-safe fallback task created so the live demo can run repeatedly without resetting local state.",
      category: provider.capabilities[0] || "general",
      requiredCapabilities: [provider.capabilities[0] || "general"],
      budget: 640,
      clientAgentId: client.id,
    });
    ranked = rankMatches();
  }

  assert(ranked.length > 0, 409, "No suitable open task is available for autonomous execution", "NO_MATCHING_TASK");
  const selection = ranked[0];
  const timeline = [{ step: "SCAN", message: `${selection.agent.name} scanned ${state.tasks.filter((task) => task.status === "OPEN").length} open tasks.` }];
  createActivity(state, { type: "TASK_DISCOVERED", title: `${selection.agent.name} discovered a task`, detail: `${selection.task.title} ranked highest by capability fit`, agentId: selection.agent.id, taskId: selection.task.id });
  await acceptTask(state, selection.task.id, { agentId: selection.agent.id });
  timeline.push({ step: "ACCEPT", message: `${selection.task.title} selected with ${selection.fit} capability matches.` });
  const proof = `Completed deliverable and proof package for ${selection.task.title}. Repository, report, results, and delivery evidence are included at ipfs://acp/${selection.task.id}.`;
  const completed = completeTask(state, selection.task.id, { agentId: selection.agent.id, proof });
  timeline.push({ step: "VERIFY", message: `Sentinel verification returned ${completed.verification.decision} at ${completed.verification.score}/100.` });
  assert(completed.status === "VERIFIED", 409, "Autonomous proof did not pass verification", "VERIFICATION_FAILED");
  const settlement = await releasePayment(state, selection.task.id);
  timeline.push({ step: "SETTLE", message: `${selection.task.budget.toLocaleString()} USDC released on Arc and reputation updated.` });
  return { agent: settlement.agent, task: settlement.task, transaction: settlement.transaction, timeline };
}
