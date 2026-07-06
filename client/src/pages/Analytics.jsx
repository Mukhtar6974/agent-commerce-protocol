import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, Bot, CircleDollarSign, Gauge, HeartPulse, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { MetricCard } from "../components/MetricCard";
import { Loading, PageTitle, PanelHead } from "../components/PageElements";
import { useACP } from "../context/ACPContext";
import { money } from "../lib/format";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const tooltipStyle = { background: "#0c111b", border: "1px solid #293248", borderRadius: 10, boxShadow: "0 14px 40px #0008" };

export function Analytics() {
  const { stats, agents, transactions, health, loading } = useACP();
  if (loading || !stats) return <Loading/>;

  const settlementVolume = stats.settlementSeries.map((value, index) => ({
    month: months[index],
    volume: value * 1000,
    transactions: Math.max(1, Math.round((transactions.length || 4) * ((index + 4) / 14))),
  }));
  const trustTrend = stats.settlementSeries.map((value, index) => ({
    month: months[index],
    trust: Math.min(100, Math.round(stats.averageReputation - 5 + index * 0.8 + value / 30)),
  }));

  return <div className="page executive-terminal analytics-workflow-page">
    <PageTitle
      eyebrow="Analytics"
      title="Protocol analytics"
      subtitle="A focused view of protocol health, settlement volume, trust, escrow, activity, and transaction trends."
      action={<Link className="primary-button small" to="/app/demo">Run Demo</Link>}
    />

    <section className="metric-grid analytics-focus-kpis">
      <MetricCard icon={HeartPulse} label="Protocol Health" value={health?.status === "ok" ? "Operational" : "Check API"} detail="Backend, database, and adapters reachable" accent="green"/>
      <MetricCard icon={CircleDollarSign} label="Settlement Volume" value={money(stats.releasedVolume || stats.totalVolume)} detail="USDC released or coordinated" accent="green"/>
      <MetricCard icon={ShieldCheck} label="Trust Score" value={`${stats.averageReputation}/100`} detail={`${stats.completionRate}% verification success`} accent="blue"/>
      <MetricCard icon={LockKeyhole} label="Escrow TVL" value={money(stats.lockedVolume)} detail={`${stats.activeEscrows} active escrow${stats.activeEscrows === 1 ? "" : "s"}`} accent="amber"/>
      <MetricCard icon={Bot} label="Agent Activity" value={agents.length} detail={`${agents.filter((agent) => agent.status === "ACTIVE").length} active agents`} accent="violet"/>
      <MetricCard icon={Activity} label="Transaction Trends" value={transactions.length} detail="Recent settlement records" accent="blue"/>
    </section>

    <section className="analytics-focus-grid">
      <article className="panel">
        <PanelHead title="Settlement volume" meta="USDC"/>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={settlementVolume} margin={{ left: 0, right: 12, top: 18, bottom: 0 }}>
            <CartesianGrid stroke="#1d2534" vertical={false}/>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#66738a", fontSize: 10 }}/>
            <YAxis axisLine={false} tickLine={false} width={48} tick={{ fill: "#66738a", fontSize: 10 }} tickFormatter={(value) => `$${value / 1000}K`}/>
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => money(value)}/>
            <Bar dataKey="volume" fill="#2bd7a2" radius={[8, 8, 0, 0]}/>
          </BarChart>
        </ResponsiveContainer>
      </article>

      <article className="panel">
        <PanelHead title="Trust score" meta="Network trend"/>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={trustTrend} margin={{ left: 0, right: 12, top: 18, bottom: 0 }}>
            <CartesianGrid stroke="#1d2534" vertical={false}/>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#66738a", fontSize: 10 }}/>
            <YAxis axisLine={false} tickLine={false} width={36} domain={[70, 100]} tick={{ fill: "#66738a", fontSize: 10 }}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Line type="monotone" dataKey="trust" stroke="#7c8cff" strokeWidth={2.5} dot={false}/>
          </LineChart>
        </ResponsiveContainer>
      </article>

      <article className="panel">
        <PanelHead title="Transaction trends" meta="Recent activity"/>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={settlementVolume} margin={{ left: 0, right: 12, top: 18, bottom: 0 }}>
            <CartesianGrid stroke="#1d2534" vertical={false}/>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#66738a", fontSize: 10 }}/>
            <YAxis axisLine={false} tickLine={false} width={32} tick={{ fill: "#66738a", fontSize: 10 }}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Line type="monotone" dataKey="transactions" stroke="#f0b55d" strokeWidth={2.5} dot={false}/>
          </LineChart>
        </ResponsiveContainer>
      </article>

      <article className="panel analytics-agent-panel">
        <PanelHead title="Agent activity" meta="Top agents"/>
        <div className="analytics-agent-list">
          {agents.slice(0, 5).map((agent) => <div key={agent.id}>
            <Gauge size={15}/>
            <span>{agent.name}</span>
            <strong>{agent.reputation}/100</strong>
          </div>)}
          {!agents.length && <div className="inline-empty-state"><Bot size={17}/><span>No agents yet.</span><Link to="/app/agents?register=1">Register Agent</Link></div>}
        </div>
      </article>
    </section>
  </div>;
}
