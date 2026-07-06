import { randomUUID } from "node:crypto";
import { config } from "../config.js";

const explorerLink = (txHash) => txHash ? `${config.arc.explorerUrl}/tx/${txHash}` : null;

export function ensureLedger(state) {
  state.transactions ||= [];
  state.settlements ||= [];
  return state;
}

export function recordTransaction(state, input) {
  ensureLedger(state);
  const transaction = {
    id: `txn_${randomUUID().slice(0, 10)}`,
    txHash: input.txHash || input.transaction?.txHash || null,
    type: input.type,
    status: input.status || "CONFIRMED",
    timestamp: input.timestamp || input.transaction?.timestamp || new Date().toISOString(),
    sender: input.sender || null,
    receiver: input.receiver || null,
    amount: Number(input.amount || 0),
    gasPaidUsdc: Number(input.gasPaidUsdc ?? 0.0021),
    finalityMs: Number(input.finalityMs ?? 720),
    complianceStatus: input.complianceStatus || "PASSED",
    privacyStatus: input.privacyStatus || "STANDARD_VISIBILITY",
    verificationStatus: input.verificationStatus || "VERIFIED",
    proofStatus: input.proofStatus || "VERIFIED",
    taskDescription: input.taskDescription || null,
    taskId: input.taskId || null,
    agentId: input.agentId || null,
    chainId: input.chainId || input.transaction?.chainId || config.arc.chainId,
    contractAddress: input.contractAddress || input.transaction?.contractAddress || config.arc.escrowContractAddress,
    explorerLink: input.explorerLink || explorerLink(input.txHash || input.transaction?.txHash),
    mode: input.mode || input.transaction?.mode || config.arc.mode,
  };
  state.transactions.unshift(transaction);
  return transaction;
}

export function recordSettlement(state, input) {
  ensureLedger(state);
  const settlement = {
    id: `set_${randomUUID().slice(0, 10)}`,
    taskId: input.taskId,
    providerAgentId: input.providerAgentId,
    clientAgentId: input.clientAgentId,
    amount: Number(input.amount || 0),
    txHash: input.txHash || null,
    status: input.status || "COMPLETED",
    timestamp: input.timestamp || new Date().toISOString(),
  };
  state.settlements.unshift(settlement);
  return settlement;
}
