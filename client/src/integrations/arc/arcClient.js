import { arcConfig, arcChainIdHex, arcNativeCurrency } from "./config";

export function getArcProvider() {
  if (typeof window === "undefined") return null;
  return window.ethereum || null;
}

export function requireArcProvider() {
  const provider = getArcProvider();
  if (!provider) throw new Error("No browser wallet found. Install MetaMask or another EIP-1193 wallet.");
  return provider;
}

export function arcExplorerLink(type, value) {
  if (!value) return arcConfig.explorerUrl;
  return `${arcConfig.explorerUrl}/${type}/${value}`;
}

export async function ensureArcNetwork(provider = requireArcProvider()) {
  const chainId = await provider.request({ method: "eth_chainId" });
  if (Number(chainId) === arcConfig.chainId) return true;

  try {
    await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: arcChainIdHex }] });
  } catch (error) {
    if (error.code !== 4902) throw error;
    await provider.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: arcChainIdHex,
        chainName: arcConfig.chainName,
        nativeCurrency: arcNativeCurrency,
        rpcUrls: [arcConfig.rpcUrl],
        blockExplorerUrls: [arcConfig.explorerUrl],
      }],
    });
  }
  return true;
}

export const arcClient = {
  config: arcConfig,
  getProvider: getArcProvider,
  requireProvider: requireArcProvider,
  ensureNetwork: ensureArcNetwork,
  explorerLink: arcExplorerLink,
  getStatus() {
    return {
      sdk: arcConfig.enableMocks ? "Mock mode" : "Ready",
      chainId: arcConfig.chainId,
      rpcUrl: arcConfig.rpcUrl,
      explorerUrl: arcConfig.explorerUrl,
      usdcAddress: arcConfig.usdcAddress,
      providerAvailable: Boolean(getArcProvider()),
      note: "Arc SDK/MCP can replace this EIP-1193 adapter when production execution is enabled.",
    };
  },
};
