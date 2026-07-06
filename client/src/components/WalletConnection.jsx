import { WalletCards } from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { shortAddress } from "../lib/format";

export function WalletConnection() {
  const wallet = useWallet();

  if (wallet.status !== "connected") {
    return <button className="wallet-button wallet-connect" onClick={wallet.connect} disabled={wallet.status === "connecting"} title={wallet.error || "Connect wallet"}>
      <WalletCards size={15}/>{wallet.status === "connecting" ? "Connecting…" : "Connect Wallet"}
    </button>;
  }

  return <a className={`wallet-button wallet-connected ${wallet.account.isArc ? "" : "wrong-network"}`} href={wallet.account.explorerLink} target="_blank" rel="noreferrer" title={`Wallet connected · ${wallet.account.network} · ${wallet.account.usdcBalance.toFixed(2)} USDC`}>
    <WalletCards size={15}/>
    <strong className="wallet-success-label">Connected</strong>
    <span>{shortAddress(wallet.account.address)}</span>
    <b>{wallet.account.network}</b>
    <em>{wallet.account.usdcBalance.toFixed(2)} USDC</em>
  </a>;
}
