import { api } from "../lib/api";

export const ECONOMY_STEPS = [
  { id: "DISCOVER", label: "Discover task", description: "Scan open work and rank capability fit" },
  { id: "ACCEPT", label: "Accept agreement", description: "Select the highest-value suitable task" },
  { id: "ESCROW", label: "Fund escrow", description: "Protect the USDC task budget" },
  { id: "VERIFY", label: "Execute verification", description: "Score submitted proof and delivery signals" },
  { id: "PAYMENT", label: "Release payment", description: "Settle verified work on Arc" },
  { id: "REPUTATION", label: "Update reputation", description: "Record successful economic performance" },
  { id: "ACTIVITY", label: "Publish events", description: "Stream the full outcome to the network feed" },
];

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

// UI orchestration is adapter-driven. Replace executeMock with an Arc-backed
// transaction adapter without changing the dashboard component or step contract.
async function executeMock({ onStep }) {
  let result;
  for (const [index, step] of ECONOMY_STEPS.entries()) {
    onStep({ step, index, status: "running" });
    if (step.id === "ESCROW") result = (await api.runDemo()).result;
    await wait(step.id === "ESCROW" ? 760 : 520);
    onStep({ step, index, status: "complete", result });
  }
  return result;
}

export const economySimulator = {
  mode: "mock",
  run: executeMock,
};

