import { Check, CircleDollarSign, Cpu, FileCheck2, FileSignature, Gauge, LoaderCircle, LockKeyhole, Search, ShieldCheck, Sparkles, Star, Workflow } from "lucide-react";
import { useState } from "react";
import { useACP } from "../context/ACPContext";
import { ECONOMY_STEPS, economySimulator } from "../services/economySimulator";
import { money } from "../lib/format";

const icons = { DISCOVER: Search, EVALUATE: Gauge, ACCEPT: Workflow, CONTRACT: FileSignature, LOCK: LockKeyhole, COMPLETE: FileCheck2, VERIFY: ShieldCheck, PAYMENT: CircleDollarSign, REPUTATION: Star, METRICS: Cpu };
const formatTime = (value) => value ? new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(value)) : "—";

export function EconomySimulator({ openValue, onStart, onStep, onComplete }) {
  const { refresh } = useACP();
  const [runState, setRunState] = useState({ running: false, activeIndex: -1, completed: [], timeline: [], result: null, error: "" });

  const run = async () => {
    setRunState({ running: true, activeIndex: 0, completed: [], timeline: [], result: null, error: "" });
    onStart?.();
    try {
      const result = await economySimulator.run({ onStep: ({ step, index, status, result: currentResult, timestamp, adapter }) => {
        setRunState((current) => ({
          ...current,
          activeIndex: status === "running" ? index : Math.min(index + 1, ECONOMY_STEPS.length - 1),
          completed: status === "complete" ? [...new Set([...current.completed, index])] : current.completed,
          timeline: [
            { id: `${step.id}_${status}_${timestamp}`, stepId: step.id, label: step.label, status, timestamp, adapterMode: adapter?.mode || economySimulator.mode },
            ...current.timeline.filter((item) => !(item.stepId === step.id && item.status === status)),
          ].slice(0, 10),
          result: currentResult || current.result,
        }));
        onStep?.({ step, index, status, result: currentResult, timestamp, adapter });
      }});
      await refresh();
      setRunState((current) => ({ ...current, running: false, activeIndex: -1, result }));
      onComplete?.(result);
    } catch (error) {
      setRunState((current) => ({ ...current, running: false, activeIndex: -1, error: error.message }));
    }
  };

  const activeStep = ECONOMY_STEPS[runState.activeIndex];
  const progress = runState.completed.length / ECONOMY_STEPS.length * 100;

  return <section className={`panel simulation-panel live-simulator span-7 ${runState.running ? "is-running" : ""}`}>
    <div className="simulation-heading"><div className="simulation-orbit"><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="simulation-core">{runState.running ? <LoaderCircle className="spin"/> : <Cpu/>}</div></div><div><span className="panel-eyebrow">Autonomous economy simulator</span><h2>{runState.running ? "Agent Alpha is executing commerce" : runState.result ? "Autonomous economy settled" : "Run a full AI-to-AI commerce cycle"}</h2><p>{runState.running ? activeStep?.description : "Mock execution today; Arc SDK and Circle USDC adapters can replace the simulation rail later."}</p></div></div>
    <button className="simulation-action simulation-button flagship-simulation-button primary-run-economy" onClick={run} disabled={runState.running}><Sparkles size={18}/>{runState.running ? `Executing ${runState.completed.length + 1} / ${ECONOMY_STEPS.length}` : "Run Autonomous Economy"}</button>
    <div className="simulator-progress" style={{ "--progress": `${runState.completed.length / ECONOMY_STEPS.length * 100}%` }}><i/></div>
    <div className="simulator-progress-meta"><span>{Math.round(progress)}% complete</span><b>{economySimulator.adapter.settlementRail} · {economySimulator.adapter.asset} {economySimulator.adapter.decimals} decimals</b></div>
    <div className="simulator-steps">{ECONOMY_STEPS.map((step, index) => { const Icon = icons[step.id]; const complete = runState.completed.includes(index); const active = runState.running && runState.activeIndex === index; const timelineItem = runState.timeline.find((item) => item.stepId === step.id && item.status === "complete") || runState.timeline.find((item) => item.stepId === step.id); return <div className={`${complete ? "complete" : ""} ${active ? "active" : ""}`} key={step.id}><span>{complete ? <Check/> : active ? <LoaderCircle className="spin"/> : <Icon/>}</span><div><strong>{step.label}</strong><small>{step.description}</small><em>{active ? "RUNNING" : complete ? "COMPLETE" : "PENDING"} · {formatTime(timelineItem?.timestamp)}</em></div></div>; })}</div>
    {runState.result && !runState.running && <div className="simulation-receipt"><Sparkles/><div><span>{runState.result.agent.name} earned</span><strong>{money(runState.result.task.budget)} USDC</strong></div><b>REP {runState.result.agent.reputation}</b></div>}
    {runState.error && <p className="simulator-error">{runState.error}</p>}
    <div className="simulation-live-log"><strong>Live execution log</strong>{runState.timeline.slice(0,5).map((event)=><div key={event.id}><span className={event.status}>{event.status === "complete" ? "DONE" : "LIVE"}</span><p>{event.label}</p><time>{formatTime(event.timestamp)}</time></div>)}</div>
    <div className="simulation-stats"><div><span>Adapter</span><strong>{economySimulator.mode.toUpperCase()}</strong></div><div><span>Open opportunity</span><strong>{money(openValue)}</strong></div></div>
  </section>;
}
