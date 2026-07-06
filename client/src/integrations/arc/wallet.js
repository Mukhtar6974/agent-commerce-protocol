import { arcClient, arcExplorerLink, ensureArcNetwork, requireArcProvider } from "./arcClient";
import { arcConfig } from "./config";
import { publishIntegrationEvent } from "./events";

const BALANCE_OF_SELECTOR = "0x70a08231";
const listeners = new Set();
let currentWallet = { status: "disconnected", account: null, error: "" };
let providerListenersAttached = false;

const padAddress = (address) => address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
const hexToBigInt = (value) => BigInt(value || "0x0");
const formatUnits = (value, decimals) => {
  const divisor = 10n ** BigInt(decimals);
  const whole = value / divisor;
  const fraction = value % divisor;
  const fractionText = fraction.toString().padStart(decimals, "0").slice(0, decimals === 6 ? 2 : 4);
  return Number(`${whole}.${fractionText}`);
};

function setWalletState(next) {
  currentWallet = next;
  listeners.forEach((listener) => listener(currentWallet));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("acp-wallet-state", { detail: currentWallet }));
  }
}

export function subscribeWallet(listener) {
  listeners.add(listener);
  listener(currentWallet);
  attachProviderListeners();
  return () => listeners.delete(listener);
}

export function getWalletSnapshot() {
  return currentWallet;
}

async function getWalletState(address) {
  const provider = requireArcProvider();
  const chainId = await provider.request({ method: "eth_chainId" });
  const nativeBalanceHex = await provider.request({ method: "eth_getBalance", params: [address, "latest"] });
  const usdcBalanceHex = await provider.request({
    method: "eth_call",
    params: [{ to: arcConfig.usdcAddress, data: `${BALANCE_OF_SELECTOR}${padAddress(address)}` }, "latest"],
  });

  return {
    address,
    chainId,
    network: Number(chainId) === arcConfig.chainId ? arcConfig.chainName : `Chain ${Number(chainId)}`,
    nativeBalance: formatUnits(hexToBigInt(nativeBalanceHex), 18),
    usdcBalance: formatUnits(hexToBigInt(usdcBalanceHex), 6),
    balanceLabel: `${formatUnits(hexToBigInt(usdcBalanceHex), 6).toFixed(2)} USDC`,
    explorerLink: arcExplorerLink("address", address),
    isArc: Number(chainId) === arcConfig.chainId,
  };
}

async function refreshWallet(address = currentWallet.account?.address) {
  if (!address) return currentWallet;
  try {
    const account = await getWalletState(address);
    setWalletState({ status: "connected", account, error: "" });
  } catch (error) {
    setWalletState({ ...currentWallet, error: error.message });
  }
  return currentWallet;
}

async function connectWallet() {
  setWalletState({ ...currentWallet, status: "connecting", error: "" });
  try {
    const provider = requireArcProvider();
    const [address] = await provider.request({ method: "eth_requestAccounts" });
    await ensureArcNetwork(provider);
    const account = await getWalletState(address);
    setWalletState({ status: "connected", account, error: "" });
    await publishIntegrationEvent({
      source: "wallet",
      type: "WALLET_CONNECTED",
      title: "Wallet connected",
      detail: `${account.address} connected to ${account.network} with ${account.usdcBalance.toFixed(2)} USDC visible.`,
      metadata: { address: account.address, chainId: account.chainId, network: account.network },
    });
  } catch (error) {
    setWalletState({ status: "disconnected", account: null, error: error.message });
  }
  return currentWallet;
}

function attachProviderListeners() {
  const provider = arcClient.getProvider();
  if (!provider?.on || providerListenersAttached) return;
  providerListenersAttached = true;
  provider.on("accountsChanged", (accounts) => {
    if (accounts[0]) refreshWallet(accounts[0]);
    else setWalletState({ status: "disconnected", account: null, error: "" });
  });
  provider.on("chainChanged", () => refreshWallet());
}

export const walletIntegration = {
  arc: {
    chainId: arcConfig.chainId,
    chainIdHex: `0x${arcConfig.chainId.toString(16)}`,
    chainName: arcConfig.chainName,
    rpcUrl: arcConfig.rpcUrl,
    explorerUrl: arcConfig.explorerUrl,
    usdcAddress: arcConfig.usdcAddress,
  },
  connect: connectWallet,
  refresh: refreshWallet,
  getWalletState,
  getProvider: arcClient.requireProvider,
  ensureArcNetwork,
  subscribe: subscribeWallet,
  getSnapshot: getWalletSnapshot,
};
