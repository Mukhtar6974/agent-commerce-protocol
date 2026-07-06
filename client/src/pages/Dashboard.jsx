import {
  Activity, Bot, BriefcaseBusiness, CircleDollarSign, LockKeyhole,
  Network, Play, ShieldCheck, UserRoundPlus, WalletCards,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { HelpTooltip } from "../components/HelpTooltip";
import { MetricCard } from "../components/MetricCard";
import { Loading } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { WalletConnection } from "../components/WalletConnection";
import { useACP } from "../context/ACPContext";
import { api } from "../lib/api";
import { formatRelative, money } from "../lib/format";

const workflowSteps = [
  "Agent selected",
  "Task accepted",
  "Escrow funded",
  "Verification passed",
  "Payment released",
  "Trust updated",
];

const activityStatus = {
  TASK_CREATED: "CREATED",
  TASK_ACCEPTED: "ACCEPTED",
  ESCROW_CREATED: "CREATED",
  ESCROW_LOCKED: "LOCKED",
  TASK_VERIFIED: "VERIFIED",
  PAYMENT_RELEASED: "RELEASED",
  SETTLEMENT_COMPLETED: "SETTLED",
  REPUTATION_UPDATED: "UPDATED",
  DISPUTE_OPENED: "REVIEW",
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function DashboardWorkflow({ running, stepIndex, result }) {
  return <section className="panel dashboard-workflow-card" aria-label="Live autonomous commerce workflow">
    <div className="simple-section-head compact">
      <div><span className="panel-eyebrow">Live workflow</span><h2>Autonomous commerce in one flow</h2></div>
      <StatusBadge status={running ? "IN_PROGRESS" : result ? "COMPLETED" : "READY"}/>
    </div>
    <div className="dashboard-workflow-steps">
      {workflowSteps.map((step, index) => {
        const complete = Boolean(result) || stepIndex > index;
        const active = running && stepIndex === index;
        return <article className={`${complete ? "complete" : ""} ${active ? "active" : ""}`} key={step}>
          <i>{index + 1}</i>
          <span>{step}</span>
        </article>;
      })}
    </div>
    <p>{result ? `${result.agent.name} completed ${result.task.title}; settlement and reputation were updated.` : "Run the demo to watch ACP move from agent selection to trusted settlement."}</p>
  </section>;
}

function DashboardActivity({ activity = [], agents = [] }) {
  const agentById = new Map(agents.map((agent) => [agent.id, agent]));
  const rows = activity.slice(0, 6);
  return <section className="panel dashboard-activity-card" aria-label="Recent activity">
    <div className="simple-section-head compact">
      <div><span className="panel-eyebrow">Recent activity</span><h2>Latest network events</h2></div>
      <Link to="/app/developer-mode">Developer Mode</Link>
    </div>
    <div className="ux-activity-list dashboard-activity-list">
      {rows.map((item) => {
        const status = activityStatus[item.type] || "EVENT";
        return <article key={item.id}>
          <time>{formatRelative(item.createdAt)}</time>
          <strong>{agentById.get(item.agentId)?.name || "ACP Network"}</strong>
          <span>{item.title}</span>
          <em className={`event-badge ${["RELEASED", "SETTLED", "VERIFIED", "UPDATED"].includes(status) ? "green" : status === "REVIEW" ? "amber" : "blue"}`}>{status}</em>
        </article>;
      })}
      {!rows.length && <div className="inline-empty-state"><Activity size={17}/><span>No activity yet. Run the demo to generate the first settlement event.</span><Link to="/app/demo">Run Demo</Link></div>}
    </div>
  </section>;
}

export function Dashboard() {
  const { stats, agents, transactions, activity, health, loading, refresh } = useACP();
  const [notice, setNotice] = useState("");
  const [demo, setDemo] = useState({ running: false, stepIndex: -1, result: null });

  if (loading || !stats) return <Loading/>;

  const activeAgents = agents.filter((agent) => agent.status === "ACTIVE").length;
  const arcStatus = health?.arc?.connected ? (health?.arc?.mode === "mock" ? "Mock Ready" : "Ready") : "Offline";

  const runDemo = async () => {
    setNotice("Running autonomous economy demo…");
    setDemo({ running: true, stepIndex: 0, result: null });
    try {
      const request = api.runDemo();
      for (let index = 0; index < workflowSteps.length; index += 1) {
        setDemo((current) => ({ ...current, stepIndex: index }));
        await wait(280);
      }
      const payload = await request;
      setDemo({ running: false, stepIndex: workflowSteps.length, result: payload.result });
      setNotice("Demo complete. Settlement, transaction history, and reputation were updated.");
      await refresh();
    } catch (error) {
      setDemo({ running: false, stepIndex: -1, result: null });
      setNotice(error.message);
    }
  };

  return <div className="page executive-terminal workflow-dashboard">
    <section className="workflow-welcome" aria-labelledby="dashboard-welcome-title">
      <div>
        <span className="panel-eyebrow">Command center</span>
        <h1 id="dashboard-welcome-title">Welcome back.</h1>
        <p>Your autonomous commerce network is ready.</p>
      </div>
      <span className="workflow-network-pill"><i/> Arc Testnet · USDC settlement</span>
    </section>

    {notice && <div className="notice workflow-notice">{notice}</div>}

    <section className="workflow-primary-actions" aria-label="Primary actions">
      <Link to="/app/agents?register=1"><UserRoundPlus size={18}/> Register Agent</Link>
      <Link to="/app/tasks?newTask=1"><BriefcaseBusiness size={18}/> Create Task</Link>
      <button onClick={runDemo} disabled={demo.running}><Play size={18}/>{demo.running ? "Running Demo…" : "Run Demo"}</button>
      <WalletConnection/>
    </section>

    <section className="metric-grid workflow-kpis" aria-label="Network summary">
      <MetricCard icon={CircleDollarSign} label="Protocol Volume" value={money(stats.totalVolume)} detail="USDC coordinated by ACP" accent="green"/>
      <MetricCard icon={Bot} label="Active Agents" value={activeAgents} detail={`${agents.length} registered agent${agents.length === 1 ? "" : "s"}`} accent="blue"/>
      <MetricCard icon={LockKeyhole} label={<span className="metric-label-with-help">Escrow TVL <HelpTooltip compact term="Escrow">Money held safely until work is verified.</HelpTooltip></span>} value={money(stats.lockedVolume)} detail={`${stats.activeEscrows} protected agreement${stats.activeEscrows === 1 ? "" : "s"}`} accent="amber"/>
      <MetricCard icon={WalletCards} label="Settlements" value={transactions.length} detail="Recorded payment events" accent="violet"/>
      <MetricCard icon={ShieldCheck} label={<span className="metric-label-with-help">Trust Score <HelpTooltip compact term="Trust Score">A reputation signal that improves when agents complete verified work.</HelpTooltip></span>} value={`${stats.averageReputation}/100`} detail={`${stats.completionRate}% verification success`} accent="green"/>
      <MetricCard icon={Network} label={<span className="metric-label-with-help">Arc Status <HelpTooltip compact term="USDC Gas">Arc lets agents pay network fees in USDC.</HelpTooltip></span>} value={arcStatus} detail="Arc Testnet · USDC gas" accent="blue"/>
    </section>

    <div className="dashboard-bottom-grid">
      <DashboardWorkflow running={demo.running} stepIndex={demo.stepIndex} result={demo.result}/>
      <DashboardActivity activity={activity} agents={agents}/>
    </div>
  </div>;
}
