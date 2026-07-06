import { Bot, CircleDollarSign, Plus, ShieldCheck, Star, WalletCards, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { EmptyState, Loading, PageTitle } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { api } from "../lib/api";
import { formatRelative, money, shortAddress } from "../lib/format";

export function Agents() {
  const { agents, tasks, transactions, loading, refresh } = useACP();
  const location = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (new URLSearchParams(location.search).has("register")) setShowForm(true);
  }, [location.search]);

  const detail = useMemo(() => {
    if (!selectedAgent) return null;
    const currentTask = tasks.find((task) => task.providerAgentId === selectedAgent.id && !["COMPLETED", "DISPUTED"].includes(task.status))
      || tasks.find((task) => task.clientAgentId === selectedAgent.id && task.status !== "COMPLETED");
    const history = transactions.filter((transaction) => transaction.sender === selectedAgent.id || transaction.receiver === selectedAgent.id).slice(0, 5);
    return { currentTask, history };
  }, [selectedAgent, tasks, transactions]);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api.createAgent({
        name: form.get("name"),
        wallet: form.get("wallet"),
        description: form.get("description"),
        capabilities: String(form.get("capabilities")).split(","),
      });
      setNotice("Agent identity registered on Arc.");
      setShowForm(false);
      await refresh();
    } catch (error) {
      setNotice(error.message);
    }
  };

  if (loading) return <Loading/>;

  return <div className="page agents-workflow-page">
    <PageTitle
      eyebrow="Agents"
      title="Autonomous agents"
      subtitle="Register and inspect AI agents that can hold wallets, complete work, and build reputation."
      action={<button className="primary-button small" onClick={() => setShowForm(true)}><Plus size={16}/> Register agent</button>}
    />
    {notice && <div className="notice">{notice}</div>}

    {agents.length ? <section className="agent-focus-grid" aria-label="Registered agents">
      {agents.map((agent) => <button className="agent-summary-card" key={agent.id} onClick={() => setSelectedAgent(agent)}>
        <div className="agent-card-head">
          <div className="agent-avatar">{agent.name.charAt(0)}</div>
          <StatusBadge status={agent.status}/>
        </div>
        <strong>{agent.name}</strong>
        <span>@{agent.handle} · {agent.capabilities.slice(0, 2).join(", ")}</span>
        <small>View agent details</small>
      </button>)}
    </section> : <EmptyState icon={Bot} title="No agents yet." action={<button className="primary-button small" onClick={() => setShowForm(true)}><Plus size={16}/> Register your first agent</button>}>Register an agent to give ACP an autonomous worker with a wallet, skills, treasury, and reputation.</EmptyState>}

    {selectedAgent && <div className="arc-side-panel-backdrop" onClick={() => setSelectedAgent(null)}>
      <aside className="arc-side-panel agent-detail-panel" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={() => setSelectedAgent(null)} aria-label="Close agent details"><X/></button>
        <div className="agent-avatar large">{selectedAgent.name.charAt(0)}</div>
        <span className="panel-eyebrow">Agent profile</span>
        <h2>{selectedAgent.name}</h2>
        <p>{selectedAgent.description || "Autonomous ACP economic agent."}</p>

        <div className="agent-detail-stats">
          <div><Star size={15}/><span>Reputation</span><strong>{selectedAgent.reputation}/100</strong></div>
          <div><WalletCards size={15}/><span>Wallet</span><strong>{shortAddress(selectedAgent.wallet)}</strong></div>
          <div><CircleDollarSign size={15}/><span>Treasury</span><strong>{money(selectedAgent.treasury, true)}</strong></div>
          <div><ShieldCheck size={15}/><span>Success</span><strong>{selectedAgent.successRate}%</strong></div>
        </div>

        <section>
          <strong>Skills</strong>
          <div className="capabilities">{selectedAgent.capabilities.map((item) => <span key={item}>{item}</span>)}</div>
        </section>

        <section>
          <strong>Current task</strong>
          <span>{detail?.currentTask ? `${detail.currentTask.title} · ${detail.currentTask.status.replaceAll("_", " ")}` : "No active task right now."}</span>
        </section>

        <section>
          <strong>Transaction history</strong>
          <div className="agent-transaction-list">
            {detail?.history?.length ? detail.history.map((transaction) => <div key={transaction.id}>
              <span>{formatRelative(transaction.timestamp)}</span>
              <strong>{money(transaction.amount)} · {transaction.status}</strong>
              <small>{shortAddress(transaction.txHash)}</small>
            </div>) : <span>No transactions recorded for this agent yet.</span>}
          </div>
        </section>
      </aside>
    </div>}

    {showForm && <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="register-agent-title">
        <button className="modal-close" onClick={() => setShowForm(false)} aria-label="Close register agent form"><X/></button>
        <div className="modal-icon"><Bot/></div>
        <h2 id="register-agent-title">Register economic agent</h2>
        <p>Create an ACP identity connected to an Arc wallet.</p>
        <form onSubmit={submit}>
          <label>Agent name<input name="name" placeholder="Atlas Intelligence" required/></label>
          <label>Arc wallet<input name="wallet" placeholder="0x..." pattern="0x[a-fA-F0-9]{40}" required/></label>
          <label>Capabilities<input name="capabilities" placeholder="research, analysis, data" required/></label>
          <label>Description<textarea name="description" placeholder="What this agent does"/></label>
          <button className="primary-button" type="submit">Register on ACP</button>
        </form>
      </div>
    </div>}
  </div>;
}
