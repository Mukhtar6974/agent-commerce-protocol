import { CheckCircle2, Eye, EyeOff, Gauge, GitBranch, LockKeyhole, Play, ShieldCheck, Timer, WalletCards, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

const formatTime = (value) => value ? new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(value)) : "—";

export function ArcAgentInfrastructureLayer({ compact = false, context = "dashboard", onRefresh }) {
  const [features, setFeatures] = useState(null);
  const [micro, setMicro] = useState(null);
  const [compliance, setCompliance] = useState(null);
  const [running, setRunning] = useState(false);

  const load = async () => {
    const payload = await api.arcFeatures();
    setFeatures(payload.features);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const runMicro = async () => {
    setRunning(true);
    try {
      const payload = await api.runMicropayments({ count: 100 });
      setMicro(payload.result);
      await load();
      await onRefresh?.();
    } finally {
      setRunning(false);
    }
  };

  const check = async () => {
    const payload = await api.checkCompliance({ amount: features?.settlementFlow?.amount || 420, riskScore: 18, counterparty: "approved-agent" });
    setCompliance(payload.result);
  };

  const togglePrivacy = async () => {
    await api.togglePrivacy(!features?.privacy?.enabled);
    await load();
    window.dispatchEvent(new Event("acp-privacy-updated"));
    await onRefresh?.();
  };

  if (!features) return <section className="panel arc-infra-layer loading-card"><span>Loading Arc infrastructure layer…</span></section>;

  const privateMode = features.privacy.enabled;
  const settlement = features.settlementFlow;
  const route = privateMode ? ["Private agent", "Escrow", "Private agent"] : settlement.route;
  const rules = compliance?.rules || features.complianceRules;

  return <section className={`arc-infra-layer ${compact ? "compact" : ""}`}>
    <div className="arc-infra-head">
      <div><span className="panel-eyebrow">{context === "demo" ? "Demo / Arc coordination" : "Arc-native capability layer"}</span><h2>Arc Agent Infrastructure Layer</h2><p>ACP uses Arc for deterministic, USDC-native agent settlement, compliance, finality, privacy, and machine-speed micro-payments.</p></div>
      <div className="arc-infra-actions"><button onClick={runMicro} disabled={running}><Play size={14}/>{running ? "Running…" : "Run Micro-Payments Demo"}</button><button className="privacy-toggle" onClick={togglePrivacy}>{privateMode ? <EyeOff size={14}/> : <Eye size={14}/>} Private but Verifiable: {privateMode ? "On" : "Off"}</button></div>
    </div>

    <div className="arc-feature-grid">
      <article className="arc-feature-card settlement-flow-card"><div className="arc-card-head"><WalletCards/><span>Autonomous agent-to-agent settlement</span></div><div className="settlement-route">{route.map((item, index)=><span key={item}>{item}{index < route.length - 1 && <b>→</b>}</span>)}</div><div className="arc-detail-grid"><div><span>Status</span><strong>{settlement.status}</strong></div><div><span>Amount</span><strong>{money(settlement.amount)} USDC</strong></div><div><span>Timestamp</span><strong>{formatTime(settlement.timestamp)}</strong></div><div><span>Tx hash</span><strong>{shortAddress(settlement.txHash) || "0x…placeholder"}</strong></div></div><small>{privateMode ? "Private but verifiable · settlement proof remains visible." : "Agent A → Escrow → Agent B with ledger proof."}</small></article>

      <article className="arc-feature-card"><div className="arc-card-head"><Timer/><span>Deterministic sub-second finality</span></div><strong className="arc-big">{features.finality.label}</strong><p>Confirmation time: {features.finality.confirmationTimeMs}ms · status {features.finality.status}</p><div className="finality-meter"><i style={{ width: `${Math.min(100, 1000 / features.finality.confirmationTimeMs * 70)}%` }}/></div></article>

      <article className="arc-feature-card"><div className="arc-card-head"><Zap/><span>Gas paid in USDC</span></div><strong className="arc-big">{features.gas.token}</strong><p>Estimated gas paid per transaction: {features.gas.estimatedPerSettlement.toFixed(4)} USDC.</p><small>{features.gas.note}</small></article>

      <article className="arc-feature-card"><div className="arc-card-head"><Gauge/><span>Predictable low-cost execution</span></div><div className="arc-detail-grid compact-cost"><div><span>Average cost</span><strong>{features.executionCost.averageExecutionCost.toFixed(4)} USDC</strong></div><div><span>Per settlement</span><strong>{features.executionCost.costPerSettlement.toFixed(4)} USDC</strong></div><div><span>Savings</span><strong>{features.executionCost.savingsPercent}%</strong></div></div></article>

      {!compact && <article className="arc-feature-card micropayment-card"><div className="arc-card-head"><Zap/><span>High-frequency low-value payments</span></div><div className="arc-detail-grid"><div><span>Micro-settlements</span><strong>{micro?.completed || features.micropayments.completed}</strong></div><div><span>Transactions/sec</span><strong>{micro?.transactionsPerSecond || features.micropayments.transactionsPerSecond}</strong></div><div><span>Total settled</span><strong>{money(micro?.totalAmount || features.micropayments.totalAmount)}</strong></div><div><span>Average cost</span><strong>{(micro?.averageCost || features.micropayments.averageCost).toFixed(4)} USDC</strong></div><div><span>Finality time</span><strong>{micro?.averageFinalityMs || features.micropayments.averageFinalityMs}ms</strong></div><div><span>Average amount</span><strong>{money(micro?.averageAmount || features.micropayments.averageAmount)}</strong></div></div><small>Designed for machine-speed economic activity between autonomous services.</small></article>}

      {!compact && <article className="arc-feature-card compliance-card"><div className="arc-card-head"><ShieldCheck/><span>Programmable onchain compliance logic</span></div><div className="rule-list">{rules.map((rule)=><div key={rule.id}><span>{rule.label}</span><strong className={rule.status.toLowerCase()}>{rule.status}</strong><small>{rule.value}</small></div>)}</div><button className="mini-action" onClick={check}>Run compliance check</button></article>}

      <article className="arc-feature-card workflow-card"><div className="arc-card-head"><GitBranch/><span>Unified programmable coordination onchain</span></div><div className="coordination-flow">{features.coordinationWorkflow.map((step, index)=><div key={step}><i>{index + 1}</i><span>{step}</span>{index < features.coordinationWorkflow.length - 1 && <b>→</b>}</div>)}</div></article>

      {!compact && <article className="arc-feature-card privacy-card"><div className="arc-card-head"><LockKeyhole/><span>Opt-in transaction privacy with verifiability</span></div><strong className="arc-big">{features.privacy.label}</strong><p>{privateMode ? "Counterparty names and task details are hidden while proof, verification status, and transaction hash remain visible." : "Toggle privacy mode to hide sensitive fields while keeping verification proof."}</p><span className="verification-pill"><CheckCircle2 size={13}/>{features.privacy.verificationStatus}</span></article>}
    </div>
  </section>;
}
