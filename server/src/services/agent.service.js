import { randomUUID } from "node:crypto";
import { assert } from "../lib/errors.js";
import { createActivity } from "./activity.service.js";
import { arcService } from "./arc.service.js";
import { recordTransaction } from "./transaction.service.js";

export async function registerAgent(state, input) {
  assert(input.name?.trim(), 400, "Agent name is required", "INVALID_AGENT");
  assert(input.wallet?.match(/^0x[a-fA-F0-9]{40}$/), 400, "A valid EVM wallet is required", "INVALID_WALLET");
  assert(!state.agents.some((agent) => agent.wallet.toLowerCase() === input.wallet.toLowerCase()), 409, "Wallet is already registered", "AGENT_EXISTS");
  const transaction = await arcService.record("AGENT_REGISTRATION", { wallet: input.wallet });
  const agent = {
    id: `agt_${randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    handle: input.handle?.trim() || input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    description: input.description?.trim() || "Autonomous commerce agent",
    wallet: input.wallet,
    capabilities: Array.isArray(input.capabilities) ? input.capabilities.map((item) => item.trim().toLowerCase()).filter(Boolean) : [],
    reputation: 80,
    completedTasks: 0,
    successRate: 100,
    treasury: 0,
    earned: 0,
    status: "ACTIVE",
    registrationTxHash: transaction.txHash,
    createdAt: transaction.timestamp,
  };
  state.agents.push(agent);
  recordTransaction(state, { type: "AGENT_REGISTERED", status: "CONFIRMED", transaction, sender: input.wallet, receiver: "ACP identity registry", amount: 0, agentId: agent.id });
  createActivity(state, { type: "AGENT_REGISTERED", title: `${agent.name} joined ACP`, detail: "Identity registered on Arc Testnet", agentId: agent.id, txHash: transaction.txHash });
  return agent;
}
