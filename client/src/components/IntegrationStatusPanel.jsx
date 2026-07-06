import { Activity, CircleDollarSign, Database, Link2, LockKeyhole, Radio, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";
import { escrowContractAdapter } from "../integrations/arc/escrow";
import { integrationEventStatus } from "../integrations/arc/events";
import { circleClient } from "../integrations/circle/circleClient";
import { api } from "../lib/api";
import { shortAddress } from "../lib/format";
import { useWallet } from "../hooks/useWallet";

const itemIcon = {
  Wallet: WalletCards,
  "Arc SDK": Link2,
  "Circle USDC": CircleDollarSign,
  "Escrow Contract": LockKeyhole,
  "Event Listener": Radio,
  Database,
};

function StatusItem({ label, value, detail, tone = "green" }) {
  const Icon = itemIcon[label] || Activity;
  return <div className="integration-status-item"><Icon/><span>{label}</span><strong className={tone}>{value}</strong><small>{detail}</small></div>;
}

export function IntegrationStatusPanel() {
  const wallet = useWallet();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    api.integrationStatus().then((payload) => setStatus(payload.status)).catch(() => setStatus(null));
  }, []);

  const circle = circleClient.getStatus();
  const escrow = escrowContractAdapter.getStatus();
  const walletConnected = wallet.status === "connected";
  const walletDetail = walletConnected
    ? `${shortAddress(wallet.account.address)} · ${wallet.account.network} · ${wallet.account.usdcBalance.toFixed(2)} USDC`
    : wallet.error || "Connect a browser wallet to execute real settlement intents.";

  return <section className="panel integration-status-panel">
    <div className="terminal-panel-head"><div><span className="panel-eyebrow">Real infrastructure integration</span><h2>Integration status</h2></div><span className="score-chip">Mock fallback enabled</span></div>
    <div className="integration-status-grid">
      <StatusItem label="Wallet" value={walletConnected ? "Connected" : "Not connected"} detail={walletDetail} tone={walletConnected ? "green" : "amber"}/>
      <StatusItem label="Arc SDK" value={status?.arcSdk || "Mock mode"} detail={`Arc Testnet · chain ${status?.arc?.chainId || 5042002}`} tone={status?.arcSdk === "Ready" ? "green" : "amber"}/>
      <StatusItem label="Circle USDC" value={status?.circleUsdc || circle.status} detail={circle.note} tone={(status?.circleUsdc || circle.status) === "Ready" ? "green" : "amber"}/>
      <StatusItem label="Escrow Contract" value={status?.escrowContract || escrow.status} detail={escrow.note} tone={(status?.escrowContract || escrow.status) === "Connected" ? "green" : "amber"}/>
      <StatusItem label="Event Listener" value="Running" detail={status?.eventListener || integrationEventStatus.mode} tone="green"/>
      <StatusItem label="Database" value={status?.database?.connected ? "Connected" : "Checking"} detail={status?.database?.engine || "SQLite persistence"} tone={status?.database?.connected ? "green" : "amber"}/>
    </div>
  </section>;
}
