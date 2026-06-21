import { arcService } from "./arc.service.js";

export async function lockEscrow(task) {
  const transaction = await arcService.record("ESCROW_LOCK", { taskId: task.id, amount: task.budget });
  task.escrow = { ...task.escrow, status: "LOCKED", lockedAt: transaction.timestamp, txHash: transaction.txHash };
  return transaction;
}

export async function releaseEscrow(task) {
  const transaction = await arcService.record("PAYMENT_RELEASE", { taskId: task.id, amount: task.budget });
  task.escrow = { ...task.escrow, status: "RELEASED", releasedAt: transaction.timestamp, txHash: transaction.txHash };
  return transaction;
}

export async function disputeEscrow(task) {
  const transaction = await arcService.record("ESCROW_DISPUTE", { taskId: task.id, amount: task.budget });
  task.escrow = { ...task.escrow, status: "DISPUTED", txHash: transaction.txHash };
  return transaction;
}

