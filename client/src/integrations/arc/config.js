const env = import.meta.env || {};

export const arcConfig = {
  chainId: Number(env.VITE_ARC_CHAIN_ID || 5042002),
  chainName: "Arc Testnet",
  rpcUrl: env.VITE_ARC_RPC_URL || "https://rpc.testnet.arc.network",
  explorerUrl: env.VITE_ARC_EXPLORER_URL || "https://testnet.arcscan.app",
  usdcAddress: "0x3600000000000000000000000000000000000000",
  enableMocks: String(env.VITE_ENABLE_MOCKS ?? "true") !== "false",
};

export const arcChainIdHex = `0x${arcConfig.chainId.toString(16)}`;

export const arcNativeCurrency = {
  name: "USDC",
  symbol: "USDC",
  decimals: 18,
};

