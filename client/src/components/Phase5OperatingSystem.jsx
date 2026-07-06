import {
  Activity, Bot, Braces, CheckCircle2, CircleDollarSign, Clock3, Code2, Cpu,
  GitBranch, LockKeyhole, MessageSquareText, Play, ShieldCheck, TrendingUp, WalletCards,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

const tooltipStyle = { background: "#0c111b", border: "1px solid #293248", borderRadius: 10, boxShadow: "0 14px 40px #0008" };

const healthIcon = {
  tps: Activity,
  settlementLatencyMs: Clock3,
  escrowTVL: LockKeyhole,
  trustIndex: ShieldCheck,
  verificationSuccessRate: CheckCircle2,
  protocolHealth: Cpu,
  agentUptime: Bot,
};

const healthLabels = {
  tps: "TPS",
  settlementLatencyMs: "Settlement latency",
  escrowTVL: "Escrow TVL",
  trustIndex: "Trust Index",
  verificationSuccessRate: "Verification Success",
  protocolHealth: "Protocol Health",
  agentUptime: "Agent Uptime",
};

const formatHealth = (key, value) => {
  if (key === "settlementLatencyMs") return `${value}ms`;
  if (key === "escrowTVL") return money(value, true);
  if (key === "trustIndex" || key === "verificationSuccessRate") return `${value}%`;
  return value;
};

export function Phase5OperatingSystem({ onRefresh }) {
  const [phase5, setPhase5] = useState(null);
  const [messages, setMessages] = useState([]);
  const [developerMode, setDeveloperMode] = useState(false);
  const [running, setRunning] = useState(false);

  const load = async () => {
    const payload = await api.phase5();
    setPhase5(payload.phase5);
    setMessages(payload.phase5.communications.slice(0, 5));
  };

  useEffect(() => { load().catch(() => {}); }, []);
  useEffect(() => {
    if (!phase5?.communications?.length) return undefined;
    let index = 0;
    const interval = window.setInterval(() => {
      const next = phase5.communications[index % phase5.communications.length];
      setMessages((current) => [next, ...current.filter((item) => item !== next)].slice(0, 7));
      index += 1;
    }, 2200);
    return () => window.clearInterval(interval);
  }, [phase5?.communications]);

  const runEnterprise = async () => {
    setRunning(true);
    try {
      const payload = await api.runEnterpriseDemo();
      setPhase5(payload.phase5);
      setMessages(payload.phase5.communications.slice(0, 7));
      await onRefresh?.();
    } finally {
      window.setTimeout(() => setRunning(false), 700);
    }
  };

  if (!phase5) return <section className="panel phase5-os loading-card"><span>Booting agent operating system…</span></section>;

  const treasuryChart = phase5.treasury.map((item) => ({
    name: item.agent.split(" ")[0],
    available: item.availableBalance,
    locked: item.lockedEscrow,
    incoming: item.incomingRevenue,
    outgoing: item.outgoingPayments,
  }));
  const healthEntries = Object.entries(phase5.health);

  return <section className={`phase5-os ${running ? "running" : ""}`}>
    <div className="phase5-hero">
      <div><span className="panel-eyebrow">Phase 5 / Agent Operating System</span><h2>ACP coordinates autonomous agents like production economic infrastructure.</h2><p>Multi-agent orchestration, live communication, AI decisions, treasury policy, health telemetry, settlement timeline, and developer event logs.</p></div>
      <div className="phase5-actions"><button className="secondary-action" onClick={() => setDeveloperMode((value) => !value)}><Code2 size={15}/>{developerMode ? "Hide Developer Mode" : "Developer Mode"}</button><button onClick={runEnterprise} disabled={running}><Play size={16}/>{running ? "Running Enterprise Demo…" : "Run Enterprise Demo"}</button></div>
    </div>

    <div className="phase5-enterprise-strip">
      <div><Bot/><span>AI agents</span><strong>{phase5.enterprise.agents || 100}</strong></div>
      <div><CircleDollarSign/><span>Settlements</span><strong>{phase5.enterprise.settlements || 1000}</strong></div>
      <div><MessageSquareText/><span>Negotiations</span><strong>{phase5.enterprise.negotiations || 500}</strong></div>
      <div><LockKeyhole/><span>Escrow contracts</span><strong>{phase5.enterprise.escrowContracts || 100}</strong></div>
    </div>

    <div className="phase5-grid">
      <article className="phase5-card orchestrator-card span-7">
        <div className="phase5-card-head"><span><GitBranch/> Multi-agent orchestrator</span><b>SIMULTANEOUS</b></div>
        <div className="orchestrator-agent-grid">{phase5.orchestrationAgents.map((agent, index) => <div className="orchestrator-agent" key={agent.id}>
          <i>{index + 1}</i><div><strong>{agent.name}</strong><span>{agent.currentState}</span><small>{agent.currentTask}</small></div>
          <div><span>Wallet</span><b>{shortAddress(agent.wallet)}</b></div><div><span>Treasury</span><b>{money(agent.treasury, true)}</b></div><div><span>Rep</span><b>{agent.reputation}</b></div>
          <em>{agent.confidenceScore}%</em>
        </div>)}</div>
      </article>

      <article className="phase5-card communications-card span-5">
        <div className="phase5-card-head"><span><MessageSquareText/> Live agent communication</span><b>LIVE</b></div>
        <div className="agent-comms">{messages.map((message, index) => <div key={`${message.speaker}_${message.timestamp}_${index}`}><strong>{message.speaker}:</strong><p>“{message.message}”</p><span>{message.channel}</span></div>)}</div>
      </article>

      <article className="phase5-card decision-center span-5">
        <div className="phase5-card-head"><span><Cpu/> AI decision center</span><b>EXPLAINABLE</b></div>
        <div className="decision-center-list">{phase5.decisions.map((decision) => <div key={decision.agent}><div><strong>{decision.agent}</strong><p>{decision.whyChosen}</p></div><span>{decision.confidence}% conf</span><span>{decision.riskScore} risk</span><span>{decision.expectedCost.toFixed(3)} USDC cost</span><span>{money(decision.expectedReward, true)} reward</span></div>)}</div>
      </article>

      <article className="phase5-card treasury-os span-7">
        <div className="phase5-card-head"><span><WalletCards/> Autonomous treasury</span><b>USDC ALLOCATION</b></div>
        <ResponsiveContainer width="100%" height={230}><AreaChart data={treasuryChart} margin={{ left: 0, right: 10, top: 12, bottom: 0 }}><defs><linearGradient id="phase5Available" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2bd7a2" stopOpacity={.35}/><stop offset="1" stopColor="#2bd7a2" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#1d2534" vertical={false}/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:"#66738a",fontSize:10}}/><YAxis axisLine={false} tickLine={false} width={44} tick={{fill:"#66738a",fontSize:10}}/><Tooltip contentStyle={tooltipStyle} formatter={(value)=>money(value)}/><Area type="monotone" dataKey="available" stroke="#2bd7a2" strokeWidth={2.2} fill="url(#phase5Available)"/><Area type="monotone" dataKey="locked" stroke="#f0b55d" strokeWidth={1.8} fill="transparent" strokeDasharray="5 4"/><Area type="monotone" dataKey="incoming" stroke="#7182ff" strokeWidth={1.8} fill="transparent"/></AreaChart></ResponsiveContainer>
        <div className="treasury-allocation">{phase5.treasury.slice(0, 3).map((item) => <div key={item.agent}><strong>{item.agent}</strong><span>Available {money(item.availableBalance, true)} · Locked {money(item.lockedEscrow, true)} · In {money(item.incomingRevenue, true)} · Out {money(item.outgoingPayments, true)}</span></div>)}</div>
      </article>

      <article className="phase5-card health-card span-5">
        <div className="phase5-card-head"><span><Activity/> Live protocol health</span><b>{phase5.health.protocolHealth}</b></div>
        <div className="phase5-health-grid">{healthEntries.map(([key, value]) => {
          const Icon = healthIcon[key] || Activity;
          return <div key={key}><Icon/><span>{healthLabels[key]}</span><strong>{formatHealth(key, value)}</strong></div>;
        })}</div>
      </article>

      <article className="phase5-card settlement-timeline-card span-7">
        <div className="phase5-card-head"><span><TrendingUp/> Real settlement timeline</span><b>ANIMATED</b></div>
        <div className="phase5-timeline">{phase5.timeline.map((stage, index) => <div className={stage.status.toLowerCase()} key={stage.stage}><i>{index + 1}</i><strong>{stage.stage}</strong><span>{stage.status}</span>{index < phase5.timeline.length - 1 && <b>↓</b>}</div>)}</div>
      </article>
    </div>

    {developerMode && <article className="phase5-card developer-mode-panel">
      <div className="phase5-card-head"><span><Braces/> Developer mode</span><b>API · ARC · CIRCLE · WALLET · SETTLEMENT · COMPLIANCE</b></div>
      <div className="developer-log-grid">{phase5.developerLogs.map((log, index) => <div key={`${log.type}_${index}`}><span>{log.type}</span><strong>{log.message}</strong><small>{new Date(log.timestamp).toLocaleTimeString()}</small></div>)}</div>
      <p>{phase5.adapterBoundary.arc} {phase5.adapterBoundary.circle}</p>
    </article>}
  </section>;
}
