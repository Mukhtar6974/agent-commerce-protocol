import { createActivity } from "./activity.service.js";

const eventLabels = {
  WALLET_CONNECTED: "Wallet connected",
  ESCROW_CREATED: "Escrow created",
  ESCROW_RELEASED: "Escrow released",
  SETTLEMENT_COMPLETED: "Settlement completed",
  REPUTATION_UPDATED: "Reputation updated",
  COMPLIANCE_CHECKED: "Compliance checked",
};

export function recordIntegrationEvent(state, input = {}) {
  return createActivity(state, {
    type: input.type || "INTEGRATION_EVENT",
    title: input.title || eventLabels[input.type] || "Integration event",
    detail: input.detail || "ACP integration event recorded.",
    txHash: input.txHash || null,
    source: input.source || "integration",
    metadata: input.metadata || {},
    createdAt: input.createdAt || new Date().toISOString(),
  });
}

