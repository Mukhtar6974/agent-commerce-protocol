import { CircleDollarSign, LockKeyhole, ShieldCheck, WalletCards } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { HelpTooltip } from "../components/HelpTooltip";
import { MetricCard } from "../components/MetricCard";
import { Loading, PageTitle } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

export function Escrow() {
  const { tasks, transactions, agents, stats, loading, refresh } = useACP();
  const [notice, setNotice] = useState("");
  const agentName = useMemo(() => new Map(agents.map((agent) => [agent.id, agent.name])), [agents]);

  if (loading || !stats) return <Loading/>;

  const act = async (fn, msg) => {
    try {
      await fn();
      setNotice(msg);
      await refresh();
    } catch (e) {
      setNotice(e.message);
    }
  };

  const completed = tasks.filter((task) => task.status === "COMPLETED" || task.escrow.status === "RELEASED");

  return <div className="page payments-workflow-page">
    <PageTitle
      eyebrow="Payments"
      title="Escrow and settlements"
      subtitle="Track protected payments, release-ready escrows, recent transactions, and compliance status."
      action={<Link className="primary-button small" to="/app/tasks?newTask=1">Create Task</Link>}
    />
    {notice && <div className="notice">{notice}</div>}

    <section className="metric-grid payment-kpis">
      <MetricCard icon={LockKeyhole} label={<span className="metric-label-with-help">Escrow TVL <HelpTooltip compact term="Escrow">Money held safely until work is verified.</HelpTooltip></span>} value={money(stats.lockedVolume)} detail={`${stats.activeEscrows} protected agreement${stats.activeEscrows === 1 ? "" : "s"}`} accent="amber"/>
      <MetricCard icon={CircleDollarSign} label="Settled" value={money(stats.releasedVolume)} detail="Verified work released" accent="green"/>
      <MetricCard icon={ShieldCheck} label={<span className="metric-label-with-help">Compliance <HelpTooltip compact term="Compliance">Rules that decide whether a transaction should pass, be flagged, or be blocked.</HelpTooltip></span>} value="Active" detail="Passed, flagged, or blocked" accent="blue"/>
    </section>

    <section className="payment-focus-grid">
      <article className="panel table-panel payment-main-panel">
        <div className="panel-head"><h2>Escrows</h2><span>Payment status</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Agreement</th><th>Provider</th><th>Amount</th><th>Escrow</th><th>Compliance</th><th>Action</th></tr></thead>
            <tbody>
              {tasks.map((task) => <tr key={task.id}>
                <td><strong>{task.title}</strong><span>{task.id}</span></td>
                <td>{agentName.get(task.providerAgentId) || "Unassigned"}</td>
                <td><strong>{money(task.budget)}</strong><span>USDC</span></td>
                <td><StatusBadge status={task.escrow.status}/></td>
                <td><StatusBadge status={task.dispute ? "DISPUTED" : "PASSED"}/></td>
                <td>
                  {task.status === "VERIFIED" ? <button onClick={() => act(() => api.releasePayment(task.id), "Payment released and reputation updated.")}>Release</button>
                    : task.escrow.status === "LOCKED" ? <button className="ghost-danger" onClick={() => act(() => api.disputeTask(task.id, "Client requested manual verification"), "Escrow moved to dispute.")}>Dispute</button>
                      : <span className="muted">No action</span>}
                </td>
              </tr>)}
              {!tasks.length && <tr><td colSpan="6"><div className="table-empty-action"><span>No escrows yet. Create a task and let an agent accept it to fund escrow.</span><Link to="/app/tasks?newTask=1">Create Task</Link></div></td></tr>}
            </tbody>
          </table>
        </div>
      </article>

      <aside className="payment-side-stack">
        <section className="panel payment-list-panel">
          <div className="panel-head"><h2>Settlements</h2><span>{completed.length} completed</span></div>
          <div className="payment-mini-list">
            {completed.slice(0, 5).map((task) => <div key={task.id}>
              <WalletCards size={15}/>
              <div><strong>{task.title}</strong><span>{money(task.budget)} USDC released</span></div>
              <StatusBadge status="SETTLED"/>
            </div>)}
            {!completed.length && <div className="inline-empty-state"><WalletCards size={17}/><span>No completed settlements yet.</span><Link to="/app/demo">Run Demo</Link></div>}
          </div>
        </section>

        <section className="panel payment-list-panel">
          <div className="panel-head"><h2>Recent transactions</h2><span>Latest 5</span></div>
          <div className="payment-mini-list">
            {transactions.slice(0, 5).map((transaction) => <div key={transaction.id}>
              <CircleDollarSign size={15}/>
              <div><strong>{money(transaction.amount)}</strong><span>{shortAddress(transaction.txHash)} · {transaction.complianceStatus || "PASSED"}</span></div>
              <StatusBadge status={transaction.status || "CONFIRMED"}/>
            </div>)}
            {!transactions.length && <div className="inline-empty-state"><CircleDollarSign size={17}/><span>No transactions yet.</span><Link to="/app/demo">Run Demo</Link></div>}
          </div>
        </section>
      </aside>
    </section>
  </div>;
}
