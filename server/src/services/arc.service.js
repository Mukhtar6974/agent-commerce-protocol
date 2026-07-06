import { EventEmitter } from "node:events";
import { randomBytes } from "node:crypto";
import { Contract, JsonRpcProvider, parseUnits } from "ethers";
import { config } from "../config.js";

const provider = new JsonRpcProvider(config.arc.rpcUrl, { chainId: config.arc.chainId, name: "arc-testnet" });
const mockHash = () => `0x${randomBytes(32).toString("hex")}`;

const escrowAbi = [
  "event AgentRegistered(address indexed agent, string metadataURI)",
  "event TaskCreated(uint256 indexed taskId, address indexed client, uint256 amount)",
  "event EscrowFunded(uint256 indexed taskId, uint256 amount)",
  "event PaymentReleased(uint256 indexed taskId, address indexed provider, uint256 amount)",
  "event TaskDisputed(uint256 indexed taskId, address indexed openedBy)",
  "event ReputationUpdated(address indexed agent, uint32 reputation)",
];

const actionToEvent = {
  AGENT_REGISTRATION: "AGENT_REGISTERED",
  ESCROW_LOCK: "ESCROW_CREATED",
  PAYMENT_RELEASE: "ESCROW_RELEASED",
  ESCROW_DISPUTE: "ESCROW_DISPUTED",
  REPUTATION_UPDATE: "REPUTATION_UPDATED",
};

export const arcEvents = new EventEmitter();

export const arcService = {
  network: {
    ...config.arc,
    name: "Arc Testnet",
    nativeGasToken: "USDC",
    usdcDecimals: 6,
    nativeGasDecimals: 18,
    mcp: { enabled: config.arc.mcpEnabled, status: config.arc.mcpEnabled ? "configured" : "not_exposed_to_runtime" },
  },

  toUSDCUnits(amount) {
    return parseUnits(String(amount), 6);
  },

  async getStatus() {
    if (config.arc.mode !== "live") {
      return { connected: true, mode: "mock", blockNumber: 1842931, latency: 42, eventListener: "mock-event-bus", ...this.network };
    }
    const started = Date.now();
    const [network, blockNumber] = await Promise.all([provider.getNetwork(), provider.getBlockNumber()]);
    return {
      connected: Number(network.chainId) === config.arc.chainId,
      mode: "live",
      blockNumber,
      latency: Date.now() - started,
      eventListener: config.arc.escrowContractAddress ? "contract-events" : "awaiting-contract-address",
      ...this.network,
    };
  },

  buildUnsignedIntent(action, payload) {
    return {
      action,
      chainId: config.arc.chainId,
      contractAddress: config.arc.escrowContractAddress,
      usdcAddress: config.arc.usdcAddress,
      amountUnits: payload.amount == null ? null : this.toUSDCUnits(payload.amount).toString(),
      payload,
      note: "Submit this intent through a user-authorized wallet, Arc SDK signer, Circle wallet, or MCP transaction tool. ACP never stores private keys.",
    };
  },

  async record(action, payload = {}) {
    const amountUnits = payload.amount == null ? null : this.toUSDCUnits(payload.amount).toString();
    if (config.arc.mode === "live") {
      if (!config.arc.escrowContractAddress) throw new Error("ARC_ESCROW_CONTRACT_ADDRESS is required for live contract writes");
      throw new Error("Live Arc writes require a user wallet, Arc SDK signer, Circle wallet, or Arc MCP execution adapter. Use POST /api/arc/intent to create an unsigned transaction intent.");
    }

    const transaction = {
      mode: config.arc.mode,
      action,
      txHash: config.arc.mode === "live" ? null : mockHash(),
      chainId: config.arc.chainId,
      amountUnits,
      explorerUrl: config.arc.explorerUrl,
      explorerLink: null,
      contractAddress: config.arc.escrowContractAddress,
      unsignedIntent: config.arc.mode === "live" ? this.buildUnsignedIntent(action, payload) : null,
      timestamp: new Date().toISOString(),
    };
    transaction.explorerLink = transaction.txHash ? `${config.arc.explorerUrl}/tx/${transaction.txHash}` : null;

    arcEvents.emit("protocol-event", {
      type: actionToEvent[action] || action,
      action,
      transaction,
      payload,
      createdAt: transaction.timestamp,
    });
    return transaction;
  },

  startEventListener() {
    if (config.arc.mode !== "live" || !config.arc.escrowContractAddress) {
      return { started: false, mode: config.arc.mode, reason: "mock mode or missing ARC_ESCROW_CONTRACT_ADDRESS" };
    }
    if (this.listenerStarted) return { started: true, mode: "live", reason: "already running" };

    const contract = new Contract(config.arc.escrowContractAddress, escrowAbi, provider);
    const forward = (type) => (...args) => {
      const event = args.at(-1);
      arcEvents.emit("protocol-event", {
        type,
        txHash: event?.log?.transactionHash,
        blockNumber: event?.log?.blockNumber,
        createdAt: new Date().toISOString(),
      });
    };
    contract.on("EscrowFunded", forward("ESCROW_CREATED"));
    contract.on("PaymentReleased", forward("ESCROW_RELEASED"));
    contract.on("PaymentReleased", forward("SETTLEMENT_COMPLETED"));
    contract.on("ReputationUpdated", forward("REPUTATION_UPDATED"));
    this.listenerStarted = true;
    return { started: true, mode: "live", contractAddress: config.arc.escrowContractAddress };
  },
};
