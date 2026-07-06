import { parseUnits } from "ethers";
import { config } from "../config.js";

export const circleUsdcService = {
  asset: "USDC",
  decimals: 6,
  issuer: "Circle",
  network: "Arc Testnet",
  contractAddress: config.arc.usdcAddress,

  toUnits(amount) {
    return parseUnits(String(amount), this.decimals).toString();
  },

  buildPaymentIntent({ taskId, amount, sender, receiver, purpose }) {
    return {
      provider: "circle-usdc-adapter",
      mode: config.arc.mode,
      network: this.network,
      asset: this.asset,
      tokenAddress: this.contractAddress,
      decimals: this.decimals,
      taskId,
      amount,
      amountUnits: this.toUnits(amount),
      sender,
      receiver,
      purpose,
      supported: config.arc.mode === "mock" ? "simulated" : "requires_wallet_or_circle_execution_adapter",
      note: "Use a user wallet, Circle wallet, or Arc MCP signer to execute this intent. ACP does not store private keys.",
    };
  },

  getStatus() {
    return {
      provider: "Circle USDC",
      network: this.network,
      tokenAddress: this.contractAddress,
      decimals: this.decimals,
      mode: config.arc.mode,
      liveExecution: false,
      executionPath: "wallet_or_circle_adapter_required",
    };
  },
};
