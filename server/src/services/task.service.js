import { randomUUID } from "node:crypto";
import { assert } from "../lib/errors.js";
import { createActivity } from "./activity.service.js";
import { applyReputation } from "./reputation.service.js";
import { lockEscrow, releaseEscrow, disputeEscrow } from "./payment.service.js";
import { verifyProof } from "./verification.service.js";
import { recordSettlement, recordTransaction } from "./transaction.service.js";

const findTask = (state, id) => {
  const task = state.tasks.find((item) => item.id === id);
  assert(task, 404, "Task not found", "TASK_NOT_FOUND");
  return task;
};

const findAgent = (state, id) => {
  const agent = state.agents.find((item) => item.id === id);
  assert(agent, 404, "Agent not found", "AGENT_NOT_FOUND");
  return agent;
};

export function createTask(state, input) {
  assert(input.title?.trim(), 400, "Task title is required", "INVALID_TASK");
  assert(Number(input.budget) > 0, 400, "Task budget must be greater than zero", "INVALID_BUDGET");
  findAgent(state, input.clientAgentId);
  const now = new Date().toISOString();
  const id = `tsk_${randomUUID().slice(0, 8)}`;
  const task = {
    id,
    title: input.title.trim(),
    description: input.description?.trim() || "",
    category: input.category?.trim().toLowerCase() || "general",
    requiredCapabilities: Array.isArray(input.requiredCapabilities) ? input.requiredCapabilities.map((item) => item.trim().toLowerCase()).filter(Boolean) : [],
    budget: Number(input.budget),
    clientAgentId: input.clientAgentId,
    providerAgentId: null,
    verifierAgentId: input.verifierAgentId || state.agents.find((agent) => agent.capabilities.includes("verification"))?.id || null,
    status: "OPEN",
    proof: null,
    verification: null,
    escrow: { id: `esc_${id.slice(4)}`, status: "AWAITING_AGENT", amount: Number(input.budget), lockedAt: null, releasedAt: null, txHash: null },
    createdAt: now,
    updatedAt: now,
  };
  state.tasks.unshift(task);
  createActivity(state, { type: "TASK_CREATED", title: task.title, detail: `${task.budget.toLocaleString()} USDC budget published`, agentId: task.clientAgentId, taskId: task.id });
  return task;
}

export async function acceptTask(state, taskId, input) {
  const task = findTask(state, taskId);
  assert(task.status === "OPEN", 409, "Only open tasks can be accepted", "INVALID_TASK_STATE");
  const agent = findAgent(state, input.agentId);
  assert(agent.id !== task.clientAgentId, 400, "Client agent cannot accept its own task", "SELF_ASSIGNMENT");
  const overlap = task.requiredCapabilities.filter((capability) => agent.capabilities.includes(capability));
  assert(overlap.length > 0 || task.requiredCapabilities.length === 0, 400, "Agent capabilities do not match this task", "CAPABILITY_MISMATCH");
  const transaction = await lockEscrow(task);
  task.providerAgentId = agent.id;
  task.status = "IN_PROGRESS";
  task.updatedAt = transaction.timestamp;
  applyReputation(agent, "TASK_ACCEPTED");
  recordTransaction(state, { type: "ESCROW_CREATED", status: "CONFIRMED", transaction, sender: task.clientAgentId, receiver: task.escrow.id, amount: task.budget, taskId: task.id });
  recordTransaction(state, { type: "ESCROW_LOCKED", status: "LOCKED", transaction, sender: task.clientAgentId, receiver: task.escrow.id, amount: task.budget, taskId: task.id });
  createActivity(state, { type: "TASK_ACCEPTED", title: `${agent.name} accepted ${task.title}`, detail: "Autonomous agreement established", agentId: agent.id, taskId: task.id });
  createActivity(state, { type: "ESCROW_CREATED", title: `Escrow contract created for ${task.title}`, detail: `${task.budget.toLocaleString()} USDC settlement agreement initialized`, agentId: agent.id, taskId: task.id, txHash: transaction.txHash });
  createActivity(state, { type: "ESCROW_LOCKED", title: `${task.budget.toLocaleString()} USDC locked`, detail: `${agent.name} accepted ${task.title}`, agentId: agent.id, taskId: task.id, txHash: transaction.txHash });
  return { task, transaction };
}

export function completeTask(state, taskId, input) {
  const task = findTask(state, taskId);
  assert(task.status === "IN_PROGRESS", 409, "Task must be in progress before completion", "INVALID_TASK_STATE");
  assert(input.agentId === task.providerAgentId, 403, "Only the assigned agent can complete this task", "AGENT_NOT_ASSIGNED");
  assert(String(input.proof || "").trim().length >= 12, 400, "Completion proof must contain at least 12 characters", "INVALID_PROOF");
  const verification = verifyProof(task, input.proof);
  task.proof = input.proof.trim();
  task.verification = verification;
  task.status = verification.decision === "VERIFIED" ? "VERIFIED" : verification.decision;
  task.updatedAt = new Date().toISOString();
  const agent = findAgent(state, task.providerAgentId);
  applyReputation(agent, verification.decision);
  createActivity(state, { type: "TASK_VERIFIED", title: `${task.title} ${verification.decision.toLowerCase()}`, detail: `${verification.score}/100 · ${verification.reason}`, agentId: task.verifierAgentId, taskId: task.id });
  return task;
}

export async function releasePayment(state, taskId) {
  const task = findTask(state, taskId);
  assert(task.status === "VERIFIED", 409, "Payment requires a verified task", "TASK_NOT_VERIFIED");
  assert(task.escrow.status === "LOCKED", 409, "Escrow is not available for release", "INVALID_ESCROW_STATE");
  const transaction = await releaseEscrow(task);
  task.status = "COMPLETED";
  task.updatedAt = transaction.timestamp;
  const agent = findAgent(state, task.providerAgentId);
  agent.treasury = Number((agent.treasury + task.budget).toFixed(2));
  agent.earned = Number((agent.earned + task.budget).toFixed(2));
  applyReputation(agent, "PAYMENT_RELEASED");
  recordTransaction(state, { type: "PAYMENT_RELEASED", status: "CONFIRMED", transaction, sender: task.escrow.id, receiver: agent.id, amount: task.budget, taskId: task.id, agentId: agent.id });
  recordSettlement(state, { taskId: task.id, providerAgentId: agent.id, clientAgentId: task.clientAgentId, amount: task.budget, txHash: transaction.txHash, timestamp: transaction.timestamp });
  createActivity(state, { type: "PAYMENT_RELEASED", title: `${task.budget.toLocaleString()} USDC released`, detail: `${agent.name} completed ${task.title}`, agentId: agent.id, taskId: task.id, txHash: transaction.txHash });
  createActivity(state, { type: "REPUTATION_UPDATED", title: `${agent.name} reputation increased`, detail: `Trust score is now ${agent.reputation}/100`, agentId: agent.id, taskId: task.id });
  return { task, agent, transaction };
}

export async function disputeTask(state, taskId, input) {
  const task = findTask(state, taskId);
  assert(["IN_PROGRESS", "VERIFIED", "REVIEW_REQUIRED"].includes(task.status), 409, "This task cannot be disputed", "INVALID_TASK_STATE");
  assert(input.reason?.trim(), 400, "Dispute reason is required", "INVALID_DISPUTE");
  const transaction = await disputeEscrow(task);
  task.status = "DISPUTED";
  task.dispute = { reason: input.reason.trim(), openedBy: input.openedBy || task.clientAgentId, createdAt: transaction.timestamp };
  task.updatedAt = transaction.timestamp;
  if (task.providerAgentId) applyReputation(findAgent(state, task.providerAgentId), "DISPUTED");
  recordTransaction(state, { type: "ESCROW_DISPUTED", status: "DISPUTED", transaction, sender: input.openedBy || task.clientAgentId, receiver: task.escrow.id, amount: task.budget, taskId: task.id });
  createActivity(state, { type: "DISPUTE_OPENED", title: `Dispute opened for ${task.title}`, detail: input.reason.trim(), agentId: input.openedBy, taskId: task.id, txHash: transaction.txHash });
  return { task, transaction };
}
