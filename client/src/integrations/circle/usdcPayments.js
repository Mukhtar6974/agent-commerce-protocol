import { circleClient } from "./circleClient";

export function buildUsdcPaymentIntent({ sender, receiver, amount, taskId, purpose = "agent-settlement" }) {
  return {
    provider: "circle-usdc-adapter",
    status: circleClient.getStatus().status,
    asset: "USDC",
    decimals: 6,
    sender,
    receiver,
    amount: Number(amount || 0),
    amountUnits: Math.round(Number(amount || 0) * 1_000_000),
    taskId,
    purpose,
    transactionHash: `0xcircle${Date.now().toString(16).padStart(58, "0")}`.slice(0, 66),
    note: "USDC payment intent placeholder. Replace with Circle wallet/payment execution once credentials and policy are configured.",
  };
}

export function getSettlementStatus(intent) {
  return {
    status: intent?.status === "Ready" ? "READY_FOR_EXECUTION" : "MOCK_SETTLEMENT_READY",
    transactionHash: intent?.transactionHash || null,
    asset: "USDC",
  };
}

