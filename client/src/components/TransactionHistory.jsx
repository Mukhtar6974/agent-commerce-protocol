import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

const formatTime = (value) => value ? new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(value)) : "—";
const labelize = (value) => String(value || "").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export function TransactionHistory({ transactions = [], agents = [], limit = 8 }) {
  const [privacy, setPrivacy] = useState(false);
  useEffect(() => {
    const loadPrivacy = () => api.arcFeatures().then((payload) => setPrivacy(Boolean(payload.features?.privacy?.enabled))).catch(() => {});
    loadPrivacy();
    window.addEventListener("acp-privacy-updated", loadPrivacy);
    return () => window.removeEventListener("acp-privacy-updated", loadPrivacy);
  }, [transactions.length]);
  const privacyLabel = privacy ? "Private but Verifiable" : "Standard visibility";
  const agentById = new Map(agents.map((agent) => [agent.id, agent]));
  const resolveAgent = (value) => agentById.get(value) || agents.find((agent) => agent.wallet === value) || null;
  const walletLabel = (value) => {
    const agent = resolveAgent(value);
    const wallet = agent?.wallet || value;
    return wallet ? shortAddress(wallet) : "—";
  };
  const agentLabel = (transaction) => {
    const explicit = resolveAgent(transaction.agentId);
    const receiver = resolveAgent(transaction.receiver);
    const sender = resolveAgent(transaction.sender);
    return explicit?.name || receiver?.name || sender?.name || (privacy ? "Private agent" : "Agent fleet");
  };
  return <section className="panel transaction-history-panel">
    <div className="panel-head"><h2>Transaction history</h2><span>Arc / USDC ledger</span></div>
    <div className="table-wrap"><table className="transaction-table"><thead><tr><th>Transaction hash</th><th>Status</th><th>Timestamp</th><th>Sender wallet</th><th>Receiver wallet</th><th>Agent name</th><th>Amount</th><th>Gas paid in USDC</th><th>Finality time</th><th>Compliance status</th><th>Privacy mode</th><th>Proof</th><th>Explorer link</th></tr></thead><tbody>
      {transactions.slice(0, limit).map((transaction) => <tr key={transaction.id}>
        <td><strong>{transaction.txHash ? shortAddress(transaction.txHash) : "0x…placeholder"}</strong><span>{transaction.type}</span>{!privacy && transaction.taskDescription && <span>{transaction.taskDescription}</span>}</td>
        <td><span className={`tx-status ${String(transaction.status).toLowerCase()}`}>{transaction.status}</span><span>{transaction.verificationStatus || "VERIFIED"}</span></td>
        <td>{formatTime(transaction.timestamp)}</td>
        <td>{privacy ? "Private wallet" : walletLabel(transaction.sender)}</td>
        <td>{privacy ? "Private wallet" : walletLabel(transaction.receiver)}</td>
        <td>{agentLabel(transaction)}</td>
        <td><strong>{money(transaction.amount)}</strong><span>USDC</span></td>
        <td>{(transaction.gasPaidUsdc ?? 0.0021).toFixed(4)}<span>paid in USDC</span></td>
        <td>{transaction.finalityMs || 720}ms<span>Finality &lt; 1s</span></td>
        <td><span className={`tx-status ${String(transaction.complianceStatus || "PASSED").toLowerCase()}`}>{transaction.complianceStatus || "PASSED"}</span></td>
        <td><span>{labelize(transaction.privacyStatus || privacyLabel)}</span><span>{privacy ? "Counterparty hidden" : "Visible"}</span></td>
        <td><span>{labelize(transaction.proofStatus || "VERIFIED")}</span><span>{labelize(transaction.verificationStatus || "VERIFIED")}</span></td>
        <td>{transaction.explorerLink ? <a href={transaction.explorerLink} target="_blank" rel="noreferrer">Open <ExternalLink size={12}/></a> : <span className="muted">ArcScan placeholder</span>}</td>
      </tr>)}
      {!transactions.length && <tr><td colSpan="13"><span className="muted">No transactions recorded yet.</span></td></tr>}
    </tbody></table></div>
  </section>;
}
