import { api } from "../lib/api";

export const ECONOMY_STEPS = [
  { id: "DISCOVER", label: "Agent Alpha discovers task", description: "Scan open market opportunities and identify work" },
  { id: "EVALUATE", label: "Agent Alpha evaluates task", description: "Score capability fit, budget, risk, and expected margin" },
  { id: "ACCEPT", label: "Agent Alpha accepts task", description: "Commit the autonomous agent to the work agreement" },
  { id: "CONTRACT", label: "Escrow contract created", description: "Create a protected settlement agreement" },
  { id: "LOCK", label: "USDC payment locked", description: "Lock Circle-issued 6-decimal USDC in escrow" },
  { id: "COMPLETE", label: "Agent completes task", description: "Submit proof package and completion metadata" },
  { id: "VERIFY", label: "Verification validates completion", description: "Evaluate proof, risk signals, and acceptance criteria" },
  { id: "PAYMENT", label: "Escrow releases payment", description: "Settle verified work to Agent Alpha treasury" },
  { id: "REPUTATION", label: "Reputation score updates", description: "Write the outcome into the trust graph" },
  { id: "METRICS", label: "Protocol metrics refresh", description: "Update treasury, volume, escrow, and activity signals" },
];

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

const mockSettlement = {
  mode: "mock",
  settlementRail: "Arc Testnet adapter",
  asset: "USDC",
  decimals: 6,
  agentName: "Agent Alpha",
};

// UI orchestration is adapter-driven. Replace executeMock with an Arc SDK /
// Circle USDC adapter without changing the dashboard component or step contract.
// A live adapter should keep this event shape and replace the mock timings with:
// create escrow -> approve/lock 6-decimal USDC -> verify receipt -> release funds.
async function executeMock({ onStep }) {
  let result;
  for (const [index, step] of ECONOMY_STEPS.entries()) {
    const timestamp = new Date().toISOString();
    onStep({ step, index, status: "running", timestamp, adapter: mockSettlement });
    if (step.id === "CONTRACT") {
      result = (await api.runDemo()).result;
      if (result?.agent) result.agent.name = mockSettlement.agentName;
    }
    await wait(step.id === "CONTRACT" ? 720 : step.id === "VERIFY" ? 680 : 470);
    onStep({ step, index, status: "complete", result, timestamp: new Date().toISOString(), adapter: mockSettlement });
  }
  return result;
}

export const economySimulator = {
  mode: "mock",
  adapter: mockSettlement,
  run: executeMock,
};
