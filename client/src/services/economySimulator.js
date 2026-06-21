import { api } from "../lib/api";

export const ECONOMY_STEPS = [
  { id: "DISCOVER", label: "Agent Alpha discovers a task", description: "Scan the market and rank capability fit" },
  { id: "ACCEPT", label: "Agent Beta accepts", description: "Commit the best provider to the agreement" },
  { id: "CONTRACT", label: "Escrow contract created", description: "Create a protected settlement agreement" },
  { id: "LOCK", label: "USDC locked", description: "Fund the task budget in programmable escrow" },
  { id: "VERIFY", label: "Verification executed", description: "Validate proof and completion signals" },
  { id: "PAYMENT", label: "Payment released", description: "Settle verified work to Agent Beta" },
  { id: "REPUTATION", label: "Reputation updated", description: "Commit the outcome to the trust graph" },
];

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

// UI orchestration is adapter-driven. Replace executeMock with an Arc-backed
// transaction adapter without changing the dashboard component or step contract.
async function executeMock({ onStep }) {
  let result;
  for (const [index, step] of ECONOMY_STEPS.entries()) {
    onStep({ step, index, status: "running" });
    if (step.id === "CONTRACT") result = (await api.runDemo()).result;
    await wait(step.id === "CONTRACT" ? 760 : 560);
    onStep({ step, index, status: "complete", result });
  }
  return result;
}

export const economySimulator = {
  mode: "mock",
  run: executeMock,
};
