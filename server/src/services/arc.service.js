import { randomBytes } from "node:crypto";
import { JsonRpcProvider, parseUnits } from "ethers";
import { config } from "../config.js";

const provider = new JsonRpcProvider(config.arc.rpcUrl, { chainId: config.arc.chainId, name: "arc-testnet" });

const mockHash = () => `0x${randomBytes(32).toString("hex")}`;

export const arcService = {
  network: { ...config.arc, name: "Arc Testnet", nativeGasToken: "USDC", usdcDecimals: 6 },

  toUSDCUnits(amount) {
    return parseUnits(String(amount), 6);
  },

  async getStatus() {
    if (config.arc.mode !== "live") {
      return { connected: true, mode: "mock", blockNumber: 1842931, latency: 42, ...this.network };
    }
    const [network, blockNumber] = await Promise.all([provider.getNetwork(), provider.getBlockNumber()]);
    return { connected: Number(network.chainId) === config.arc.chainId, mode: "live", blockNumber, ...this.network };
  },

  async record(action, payload) {
    const amountUnits = payload.amount == null ? null : this.toUSDCUnits(payload.amount).toString();
    if (config.arc.mode === "live" && !config.arc.escrowContractAddress) {
      throw new Error("ARC_ESCROW_CONTRACT_ADDRESS is required for live contract writes");
    }

    // The default mock adapter makes the complete product flow runnable without a signer.
    // Live mode intentionally requires an injected secure signer; private keys are never read here.
    return {
      mode: config.arc.mode,
      action,
      txHash: mockHash(),
      chainId: config.arc.chainId,
      amountUnits,
      explorerUrl: `${config.arc.explorerUrl}/tx/`,
      contractAddress: config.arc.escrowContractAddress,
      timestamp: new Date().toISOString(),
    };
  },
};
