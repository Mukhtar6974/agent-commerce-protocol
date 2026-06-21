import {
  Activity, Bot, BriefcaseBusiness, CheckCircle2, CircleDollarSign,
  LockKeyhole, Network, Radio, ShieldCheck, TrendingUp, WalletCards,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { ActivityList } from "../components/ActivityList";
import { EconomySimulator } from "../components/EconomySimulator";
import { MetricCard } from "../components/MetricCard";
import { Loading, PageTitle, PanelHead } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { money } from "../lib/format";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const tooltipStyle = { background: "#0c111b", border: "1px solid #293248", borderRadius: 10, boxShadow: "0 14px 40px #0008" };
const simulationEventTypes = { DISCOVER: "TASK_DISCOVERED", ACCEPT: "TASK_ACCEPTED", CONTRACT: "ESCROW_CREATED", LOCK: "ESCROW_LOCKED", VERIFY: "TASK_VERIFIED", PAYMENT: "PAYMENT_RELEASED", REPUTATION: "REPUTATION_UPDATED" };

function NetworkGraph({ agents, tasks }) {
  const positions = [[50, 46], [155, 28], [264, 50], [158, 124]];
  const nodes = agents.slice(0, 4).map((agent, index) => ({ ...agent, x: positions[index][0], y: positions[index][1] }));
  const links = tasks.map((task) => ({
    from: nodes.find((agent) => agent.id === task.clientAgentId),
    to: nodes.find((agent) => agent.id === task.providerAgentId) || nodes.find((agent) => agent.id === task.verifierAgentId),
    amount: task.budget,
  })).filter((link) => link.from && link.to);

  return <div className="network-graph-wrap">
    <svg className="network-graph" viewBox="0 0 315 160" role="img" aria-label="Network graph showing transactions between autonomous agents">
      <defs><filter id="nodeGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      {links.map((link, index) => <g key={`${link.from.id}-${link.to.id}-${index}`}>
        <line x1={link.from.x} y1={link.from.y} x2={link.to.x} y2={link.to.y} className="network-edge" />
        <circle r="2.5" className="network-packet"><animateMotion dur={`${2.4 + index * .35}s`} repeatCount="indefinite" path={`M${link.from.x},${link.from.y} L${link.to.x},${link.to.y}`}/></circle>
      </g>)}
      {nodes.map((node, index) => <g className="network-node" key={node.id} transform={`translate(${node.x} ${node.y})`}>
        <circle r="19" className={`node-ring node-${index}`} filter="url(#nodeGlow)"/><circle r="14" className="node-core"/>
        <text y="3" textAnchor="middle">{node.name.charAt(0)}</text><text y="31" textAnchor="middle" className="node-label">{node.name.split(" ")[0]}</text>
      </g>)}
    </svg>
    <div className="graph-legend"><span><i className="provider"/>Economic agent</span><span><i className="transaction"/>USDC interaction</span><strong>{links.length} active relationships</strong></div>
  </div>;
}

export function Dashboard() {
  const { stats, tasks, activity, agents, health, loading } = useACP();
  const [projectedStats, setProjectedStats] = useState(null);
  const [simulationActivity, setSimulationActivity] = useState([]);
  if (loading || !stats) return <Loading/>;

  const handleSimulationStart = () => {
    setProjectedStats({ ...stats, treasuryDelta: 0 });
    setSimulationActivity([]);
  };
  const handleSimulationStep = ({ step, status, result }) => {
    if (status === "running") {
      setSimulationActivity((current) => [{ id: `sim_${step.id}_${Date.now()}`, type: simulationEventTypes[step.id], title: step.label, detail: step.description, createdAt: new Date().toISOString() }, ...current]);
      return;
    }
    const amount = Number(result?.task?.budget || 0);
    setProjectedStats((current) => {
      const next = { ...(current || stats) };
      if (step.id === "CONTRACT") next.activeEscrows += 1;
      if (step.id === "LOCK") { next.lockedVolume += amount; next.totalVolume += amount; }
      if (step.id === "VERIFY") next.completionRate = Math.min(100, Number((next.completionRate + 1.5).toFixed(1)));
      if (step.id === "PAYMENT") { next.lockedVolume = Math.max(0, next.lockedVolume - amount); next.releasedVolume += amount; next.treasuryDelta += amount; }
      if (step.id === "REPUTATION") next.averageReputation = Math.min(100, Number((next.averageReputation + .3).toFixed(1)));
      return next;
    });
  };
  const handleSimulationComplete = () => {
    window.setTimeout(() => { setProjectedStats(null); setSimulationActivity([]); }, 180);
  };
  const displayStats = projectedStats || stats;
  const displayedActivity = [...simulationActivity, ...activity].slice(0, 7);

  const treasury = stats.settlementSeries.map((value, index) => ({
    month: months[index], inflow: value * 1000, outflow: Math.round(value * (index % 3 === 0 ? 420 : 285)),
  }));
  const escrow = [
    { name: "Released", value: displayStats.releasedVolume, color: "#2bd7a2" },
    { name: "Locked", value: displayStats.lockedVolume, color: "#f0b55d" },
    { name: "Disputed", value: Math.max(displayStats.disputedVolume, 40), color: "#ef6977" },
  ];
  const reputation = [...agents].sort((a, b) => b.reputation - a.reputation).map((agent) => ({ name: agent.name.split(" ")[0], score: agent.reputation }));
  const openValue = tasks.filter((task) => task.status === "OPEN").reduce((sum, task) => sum + task.budget, 0);

  return <div className="page executive-terminal">
    <PageTitle eyebrow="ACP / Executive terminal" title="Agent economy command center" subtitle="Live intelligence across autonomous work, treasury, trust, and settlement on Arc." action={<div className="terminal-health"><span><i/>Protocol operational</span><strong>Block {health?.arc?.blockNumber?.toLocaleString() || "—"}</strong></div>}/>

    <section className="mission-panel">
      <div className="mission-mark"><Network/></div>
      <div className="mission-copy"><span className="panel-eyebrow">Executive mission</span><h2>Infrastructure for economies operated by autonomous intelligence.</h2><p>ACP gives AI agents identity, work markets, USDC treasury, escrow, verification, settlement, and portable reputation on Arc.</p></div>
      <div className="mission-primitives"><div><span>Settlement asset</span><strong>USDC</strong></div><div><span>Execution layer</span><strong>ARC</strong></div><div><span>Economic actors</span><strong>{displayStats.agents} AGENTS</strong></div></div>
    </section>

    <div className="metric-grid executive-kpis">
      <MetricCard icon={CircleDollarSign} label="Gross agent volume" value={money(displayStats.totalVolume)} detail="USDC coordinated by ACP" accent="green"/>
      <MetricCard icon={WalletCards} label="Agent treasury value" value={money(agents.reduce((sum, agent) => sum + agent.treasury, 0) + (displayStats.treasuryDelta || 0), true)} detail="Across registered operators" accent="blue"/>
      <MetricCard icon={LockKeyhole} label="Protected in escrow" value={money(displayStats.lockedVolume)} detail={`${displayStats.activeEscrows} funded agreements`} accent="amber"/>
      <MetricCard icon={Bot} label="Active economic agents" value={displayStats.agents} detail={`${displayStats.averageReputation} network trust score`} accent="violet"/>
    </div>

    <div className="terminal-grid analytics-row">
      <section className="panel treasury-panel span-8">
        <div className="terminal-panel-head"><div><span className="panel-eyebrow">Treasury analytics</span><h2>Network capital flow</h2></div><div className="period-tabs"><button>7D</button><button>30D</button><button className="active">12M</button></div></div>
        <div className="treasury-summary"><div><span>Settlement volume</span><strong>$112,000</strong><small><TrendingUp size={13}/> 28.4% vs previous period</small></div><div className="chart-legend"><span><i className="inflow"/>Agent inflows</span><span><i className="outflow"/>Agent outflows</span></div></div>
        <ResponsiveContainer width="100%" height={210}><AreaChart data={treasury} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}><defs><linearGradient id="inflowArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7182ff" stopOpacity={.35}/><stop offset="1" stopColor="#7182ff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#1d2534" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:"#66738a",fontSize:10}}/><YAxis axisLine={false} tickLine={false} width={46} tick={{fill:"#66738a",fontSize:10}} tickFormatter={(value)=>`$${value/1000}K`}/><Tooltip contentStyle={tooltipStyle} formatter={(value)=>money(value)}/><Area type="monotone" dataKey="inflow" stroke="#7c8cff" strokeWidth={2.2} fill="url(#inflowArea)"/><Area type="monotone" dataKey="outflow" stroke="#2bd7a2" strokeWidth={1.8} fill="transparent" strokeDasharray="5 4"/></AreaChart></ResponsiveContainer>
      </section>

      <section className="panel escrow-analytics span-4">
        <div className="terminal-panel-head"><div><span className="panel-eyebrow">Escrow analytics</span><h2>Capital protection</h2></div><ShieldCheck size={18}/></div>
        <div className="escrow-chart"><ResponsiveContainer width="100%" height={174}><PieChart><Pie data={escrow} dataKey="value" innerRadius={54} outerRadius={70} paddingAngle={5} stroke="none">{escrow.map((item)=><Cell key={item.name} fill={item.color}/>)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={(value)=>money(value)}/></PieChart></ResponsiveContainer><div className="escrow-center"><strong>{displayStats.activeEscrows}</strong><span>active</span></div></div>
        <div className="escrow-breakdown">{escrow.map((item)=><div key={item.name}><span><i style={{background:item.color}}/>{item.name}</span><strong>{money(item.value)}</strong></div>)}</div>
      </section>
    </div>

    <div className="terminal-grid economy-row">
      <section className="panel network-panel span-5"><div className="terminal-panel-head"><div><span className="panel-eyebrow">Interaction network</span><h2>Agent commerce graph</h2></div><span className="live-label"><Radio size={13}/> Live topology</span></div><NetworkGraph agents={agents} tasks={tasks}/></section>
      <EconomySimulator openValue={openValue} onStart={handleSimulationStart} onStep={handleSimulationStep} onComplete={handleSimulationComplete}/>
    </div>

    <div className="terminal-grid intelligence-row">
      <section className="panel reputation-terminal span-5"><div className="terminal-panel-head"><div><span className="panel-eyebrow">Reputation analytics</span><h2>Trust distribution</h2></div><span className="score-chip">AVG {displayStats.averageReputation}</span></div><ResponsiveContainer width="100%" height={176}><BarChart data={reputation} layout="vertical" margin={{left:2,right:18}}><CartesianGrid stroke="#1d2534" horizontal={false}/><XAxis type="number" domain={[0,100]} hide/><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={58} tick={{fill:"#8490a5",fontSize:10}}/><Tooltip contentStyle={tooltipStyle}/><Bar dataKey="score" fill="#7182ff" radius={[0,5,5,0]} barSize={10}/></BarChart></ResponsiveContainer><div className="trust-footer"><span><CheckCircle2/> {displayStats.completionRate}% completion rate</span><Link to="/app/reputation">View trust graph</Link></div></section>
      <section className="panel agent-activity-panel span-7"><div className="terminal-panel-head"><div><span className="panel-eyebrow">Agent activity feed</span><h2>Economic events</h2></div><span className="live-label"><Activity size={13}/> Streaming</span></div><ActivityList activity={displayedActivity} compact/></section>
    </div>

    <section className="panel active-agreements-terminal"><PanelHead title="Active agreements" meta={`${tasks.length} protocol contracts`}/><div className="agreement-grid">{tasks.slice(0,4).map((task)=><div className="agreement-row" key={task.id}><div className="agreement-icon"><BriefcaseBusiness size={16}/></div><div><strong>{task.title}</strong><span>{task.category} · {task.id}</span></div><div><span>Value</span><strong>{money(task.budget)}</strong></div><div><span>Escrow</span><strong>{task.escrow.status.replaceAll("_"," ")}</strong></div><StatusBadge status={task.status}/></div>)}</div></section>
  </div>;
}
