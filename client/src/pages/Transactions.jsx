import { Loading, PageTitle } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { money, shortAddress } from "../lib/format";

function RecentTransactions({ transactions = [], agents = [] }) {
  const agentById = new Map(agents.map((agent) => [agent.id, agent]));
  const label = (value) => agentById.get(value)?.name || shortAddress(value) || "ACP Escrow";
  return <section className="panel table-panel ux-transaction-panel">
    <div className="panel-head"><h2>Recent transactions</h2><span>Simple settlement view</span></div>
    <div className="table-wrap">
      <table className="ux-simple-table">
        <thead><tr><th>Sender</th><th>Receiver</th><th>Amount</th><th>Status</th><th>Hash</th></tr></thead>
        <tbody>
          {transactions.slice(0, 12).map((transaction) => <tr key={transaction.id}>
            <td>{label(transaction.sender)}</td>
            <td>{label(transaction.receiver)}</td>
            <td><strong>{money(transaction.amount)}</strong><span>USDC</span></td>
            <td><StatusBadge status={transaction.status || "CONFIRMED"}/></td>
            <td><strong>{shortAddress(transaction.txHash) || "0x…placeholder"}</strong></td>
          </tr>)}
          {!transactions.length && <tr><td colSpan="5"><span className="muted">No transactions yet. Run the live demo to create the first settlement.</span></td></tr>}
        </tbody>
      </table>
    </div>
  </section>;
}

export function Transactions() {
  const { transactions, agents, loading } = useACP();
  if (loading) return <Loading/>;
  return <div className="page executive-terminal">
    <PageTitle eyebrow="Payments" title="Recent transactions" subtitle="A clean settlement record for business users. Developer diagnostics and raw events live in Settings → Developer Mode."/>
    <RecentTransactions transactions={transactions} agents={agents}/>
  </div>;
}
