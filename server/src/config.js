import "dotenv/config";

export const config = {
  port: Number(process.env.PORT || 8787),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  arc: {
    mode: process.env.ARC_MODE || "mock",
    chainId: 5042002,
    rpcUrl: process.env.ARC_TESTNET_RPC_URL || "https://rpc.testnet.arc.network",
    explorerUrl: "https://testnet.arcscan.app",
    usdcAddress: "0x3600000000000000000000000000000000000000",
    escrowContractAddress: process.env.ARC_ESCROW_CONTRACT_ADDRESS || null,
    confirmations: 1,
    mcpEnabled: process.env.ARC_MCP_ENABLED === "true",
  },
};
