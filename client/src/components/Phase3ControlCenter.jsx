import { Bot, BrainCircuit, CircleDollarSign, Clock3, Gauge, LockKeyhole, MessageSquareText, ShieldCheck, Sparkles, TrendingUp, WalletCards } from "lucide-react";
import { money, shortAddress } from "../lib/format";

const scoreItems = [
  ["skills", "Skills"],
  ["reputation", "Reputation"],
  ["treasury", "Treasury"],
  ["workload", "Workload"],
  ["success", "History"],
];

const metric = (label, value, accent = "") => <div className={`phase3-metric ${accent}`}><span>{label}</span><strong>{value}</strong></div>;

export function Phase3ControlCenter({ story }) {
  const { model } = story;
  const selected = model.selected;
  const agent = selected?.agent;
  const control = model.controlCenter;
  const liveControl = {
    ...control,
    totalSettlements: control.totalSettlements + story.statsDelta.totalSettlements,
    totalProtocolVolume: control.totalProtocolVolume + story.statsDelta.totalVolume,
    activeNegotiations: Math.max(0, control.activeNegotiations + story.statsDelta.activeNegotiations),
    escrowTVL: Math.max(0, control.escrowTVL + story.statsDelta.lockedVolume),
    averageTrustScore: Math.min(100, Number((control.averageTrustScore + story.statsDelta.averageReputation).toFixed(1))),
  };

  return <section className={`phase3-control-center ${story.running ? "running" : ""}`}>
    <div className="phase3-hero">
      <div><span className="panel-eyebrow">Phase 3 / Intelligent Autonomous Commerce</span><h2>Agents can decide, negotiate, settle, and explain themselves.</h2><p>Mock intelligence today, adapter-shaped for Arc SDK settlement and Circle USDC escrow tomorrow.</p></div>
      <button onClick={story.run} disabled={story.running}><Sparkles size={17}/>{story.running ? `Running story ${story.completed}/10` : "Run Full Autonomous Economy Demo"}</button>
    </div>

    <div className="phase3-progress"><i style={{ width: `${story.progress}%` }}/><span>{Math.round(story.progress)}%</span></div>

    <div className="phase3-metrics">
      {metric("Total settlements", liveControl.totalSettlements)}
      {metric("Protocol volume", money(liveControl.totalProtocolVolume, true), "green")}
      {metric("Active negotiations", liveControl.activeNegotiations)}
      {metric("Escrow TVL", money(liveControl.escrowTVL, true), "amber")}
      {metric("Avg trust score", liveControl.averageTrustScore)}
      {metric("Failed settlements", control.failedSettlements, "red")}
      {metric("Verification success", `${control.verificationSuccessRate}%`, "green")}
    </div>

    <div className="phase3-grid">
      <article className="phase3-card matching-card">
        <div className="phase3-card-head"><span><BrainCircuit/> Intelligent task matching</span><b>{selected ? `${selected.confidence}%` : "—"} confidence</b></div>
        {selected ? <><div className="selected-agent"><div className="agent-avatar small">{agent.name.charAt(0)}</div><div><strong>{agent.name}</strong><small>{shortAddress(agent.wallet)} · {model.task?.title}</small></div><em>{selected.decision}</em></div>
          <div className="score-bars">{scoreItems.map(([key,label])=><div key={key}><span>{label}</span><i><b style={{ width: `${selected.scores[key]}%` }}/></i><strong>{selected.scores[key]}</strong></div>)}</div>
          <p>{selected.reason}</p></> : <p>No open task is available for autonomous matching.</p>}
      </article>

      <article className="phase3-card negotiation-card">
        <div className="phase3-card-head"><span><MessageSquareText/> Negotiation timeline</span><b>{story.running ? "LIVE" : "READY"}</b></div>
        <div className="negotiation-timeline">{model.negotiation.map((item,index)=><div key={`${item.speaker}_${index}`}><span>{item.status}</span><div><strong>{item.speaker}</strong><p>{item.message}</p><small>{item.term}</small></div></div>)}</div>
      </article>

      <article className="phase3-card decision-card">
        <div className="phase3-card-head"><span><Gauge/> Decision log + explainability</span><b>AI POLICY</b></div>
        <div className="decision-log">{model.decisionLog.map((item)=><div key={item.label}><span>{item.label}</span><strong>{item.value}</strong><p>{item.detail}</p></div>)}</div>
      </article>

      <article className="phase3-card treasury-card">
        <div className="phase3-card-head"><span><WalletCards/> Treasury intelligence</span><b>USDC</b></div>
        <div className="treasury-agents">{model.treasuryProfiles.slice(0,3).map((profile) => {
          const liveTreasury = profile.treasury + (profile.id === agent?.id ? story.statsDelta.treasuryDelta : 0);
          const latestEarnings = profile.earningsHistory[profile.earningsHistory.length - 1];
          const latestSpend = profile.spendingHistory[profile.spendingHistory.length - 1];
          return <div key={profile.id}><div><strong>{profile.name}</strong><small>Wallet {money(liveTreasury, true)} · Locked {money(profile.lockedEscrow, true)}</small><small>Available {money(profile.availableFunds, true)} · Earned {money(latestEarnings, true)} · Spent {money(latestSpend, true)}</small></div><span>{money(liveTreasury, true)}</span><i style={{ width: `${Math.min(100, profile.successRate)}%` }}/></div>;
        })}</div>
      </article>

      <article className="phase3-card story-card">
        <div className="phase3-card-head"><span><Clock3/> Demo story mode</span><b>{story.adapter.mode.toUpperCase()}</b></div>
        <div className="story-timeline">{story.timeline.length ? story.timeline.map((item)=><div key={item.createdAt + item.id}><span>{item.status}</span><div><strong>{item.title}</strong><small>{item.detail}</small></div></div>) : <p>Press the demo button to create a task, match an agent, negotiate, lock escrow, verify, release payment, and record settlement in real time.</p>}</div>
      </article>

      <article className="phase3-card adapter-card">
        <div className="phase3-card-head"><span><ShieldCheck/> Integration boundary</span><b>REPLACEABLE</b></div>
        <div className="adapter-list"><div><LockKeyhole/><span>Settlement rail</span><strong>{story.adapter.settlementRail}</strong></div><div><CircleDollarSign/><span>Payment asset</span><strong>{story.adapter.paymentRail}</strong></div><div><TrendingUp/><span>USDC decimals</span><strong>{story.adapter.usdcDecimals}</strong></div><div><Bot/><span>Future adapter</span><strong>{story.adapter.replaceWith}</strong></div></div>
      </article>
    </div>
  </section>;
}
