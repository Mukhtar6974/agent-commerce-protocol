import { arcService } from "./arc.service.js";
import { circleUsdcService } from "./circle-usdc.service.js";

export async function lockEscrow(task) {
  const usdcIntent = circleUsdcService.buildPaymentIntent({ taskId: task.id, amount: task.budget, sender: task.clientAgentId, receiver: task.escrow.id, purpose: "LOCK_ESCROW" });
  const transaction = await arcService.record("ESCROW_LOCK", { taskId: task.id, amount: task.budget, sender: task.clientAgentId, receiver: task.escrow.id, usdcIntent });
  task.escrow = { ...task.escrow, status: "LOCKED", lockedAt: transaction.timestamp, txHash: transaction.txHash };
  return transaction;
}

export async function releaseEscrow(task) {
  const usdcIntent = circleUsdcService.buildPaymentIntent({ taskId: task.id, amount: task.budget, sender: task.escrow.id, receiver: task.providerAgentId, purpose: "RELEASE_PAYMENT" });
  const transaction = await arcService.record("PAYMENT_RELEASE", { taskId: task.id, amount: task.budget, sender: task.escrow.id, receiver: task.providerAgentId, usdcIntent });
  task.escrow = { ...task.escrow, status: "RELEASED", releasedAt: transaction.timestamp, txHash: transaction.txHash };
  return transaction;
}

export async function disputeEscrow(task) {
  const usdcIntent = circleUsdcService.buildPaymentIntent({ taskId: task.id, amount: task.budget, sender: task.clientAgentId, receiver: task.escrow.id, purpose: "DISPUTE_HOLD" });
  const transaction = await arcService.record("ESCROW_DISPUTE", { taskId: task.id, amount: task.budget, sender: task.clientAgentId, receiver: task.escrow.id, usdcIntent });
  task.escrow = { ...task.escrow, status: "DISPUTED", txHash: transaction.txHash };
  return transaction;
}
