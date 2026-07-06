import { arcClient, arcExplorerLink } from "./arcClient";
import { arcConfig } from "./config";
import { publishIntegrationEvent } from "./events";

const mockHash = (label = "escrow") => {
  const encodedLabel = Array.from(label).map((char) => char.charCodeAt(0).toString(16).padStart(2, "0")).join("");
  return `0x${`${encodedLabel}${Date.now().toString(16)}`.padEnd(64, "0")}`.slice(0, 66);
};

export const escrowContractAdapter = {
  getStatus() {
    return {
      status: arcConfig.enableMocks ? "Mock mode" : "Connected",
      contractAddress: null,
      chainId: arcConfig.chainId,
      note: "TODO: set deployed escrow contract address and replace mock methods with Arc SDK/MCP contract calls.",
    };
  },

  async createEscrow(taskId, receiver, amount) {
    const txHash = mockHash("create");
    const result = {
      escrowId: `escrow_${taskId || Date.now()}`,
      taskId,
      receiver,
      amount: Number(amount || 0),
      status: arcConfig.enableMocks ? "MOCK_ESCROW_CREATED" : "PENDING_SIGNATURE",
      txHash,
      explorerLink: arcExplorerLink("tx", txHash),
      mode: arcClient.getStatus().sdk,
    };
    await publishIntegrationEvent({ source: "arc-escrow", type: "ESCROW_CREATED", title: "Escrow created", detail: `${result.amount} USDC escrow created for ${receiver}.`, txHash, metadata: result });
    return result;
  },

  async releaseEscrow(escrowId) {
    const txHash = mockHash("release");
    const result = { escrowId, status: "ESCROW_RELEASED", txHash, explorerLink: arcExplorerLink("tx", txHash) };
    await publishIntegrationEvent({ source: "arc-escrow", type: "ESCROW_RELEASED", title: "Escrow released", detail: `${escrowId} released to settlement receiver.`, txHash, metadata: result });
    await publishIntegrationEvent({ source: "arc-escrow", type: "SETTLEMENT_COMPLETED", title: "Settlement completed", detail: `${escrowId} finalized on Arc adapter.`, txHash, metadata: result });
    return result;
  },

  async disputeEscrow(escrowId) {
    const txHash = mockHash("dispute");
    const result = { escrowId, status: "ESCROW_DISPUTED", txHash, explorerLink: arcExplorerLink("tx", txHash) };
    await publishIntegrationEvent({ source: "arc-escrow", type: "ESCROW_DISPUTED", title: "Escrow disputed", detail: `${escrowId} moved to dispute state.`, txHash, metadata: result });
    return result;
  },

  async getEscrowStatus(escrowId) {
    return {
      escrowId,
      status: arcConfig.enableMocks ? "MOCK_ACTIVE" : "READ_CONTRACT_TODO",
      finality: "< 1s",
      gasToken: "USDC",
      note: "TODO: replace with deployed escrow contract read call.",
    };
  },

  async getSettlementEvents() {
    return [
      { type: "EscrowCreated", status: "mock", finalityMs: 720 },
      { type: "EscrowReleased", status: "mock", finalityMs: 690 },
      { type: "SettlementCompleted", status: "mock", finalityMs: 640 },
    ];
  },
};
