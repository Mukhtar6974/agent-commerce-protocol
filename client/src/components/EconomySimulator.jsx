import { Check, CircleDollarSign, Cpu, LoaderCircle, LockKeyhole, Radio, Search, ShieldCheck, Sparkles, Star, Workflow } from "lucide-react";
import { useState } from "react";
import { useACP } from "../context/ACPContext";
import { ECONOMY_STEPS, economySimulator } from "../services/economySimulator";
import { money } from "../lib/format";

const icons = { DISCOVER: Search, ACCEPT: Workflow, ESCROW: LockKeyhole, VERIFY: ShieldCheck, PAYMENT: CircleDollarSign, REPUTATION: Star, ACTIVITY: Radio };

export function EconomySimulator({ openValue }) {
  const { refresh } = useACP();
  const [runState, setRunState] = useState({ running: false, activeIndex: -1, completed: [], result: null, error: "" });

  const run = async () => {
    setRunState({ running: true, activeIndex: 0, completed: [], result: null, error: "" });
    try {
      const result = await economySimulator.run({ onStep: ({ index, status, result: currentResult }) => {
        setRunState((current) => ({
          ...current,
          activeIndex: status === "running" ? index : Math.min(index + 1, ECONOMY_STEPS.length - 1),
          completed: status === "complete" ? [...new Set([...current.completed, index])] : current.completed,
          result: currentResult || current.result,
        }));
      }});
      await refresh();
      setRunState((current) => ({ ...current, running: false, activeIndex: -1, result }));
    } catch (error) {
      setRunState((current) => ({ ...current, running: false, activeIndex: -1, error: error.message }));
    }
  };

  return <section className={`panel simulation-panel live-simulator span-4 ${runState.running ? "is-running" : ""}`}>
    <div className="simulation-heading"><div className="simulation-orbit"><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="simulation-core">{runState.running ? <LoaderCircle className="spin"/> : <Cpu/>}</div></div><div><span className="panel-eyebrow">Economy simulation</span><h2>{runState.running ? "Autonomous economy executing" : runState.result ? "Simulation settled" : "Autonomous execution ready"}</h2></div></div>
    <div className="simulator-progress" style={{ "--progress": `${runState.completed.length / ECONOMY_STEPS.length * 100}%` }}><i/></div>
    <div className="simulator-steps">{ECONOMY_STEPS.map((step, index) => { const Icon = icons[step.id]; const complete = runState.completed.includes(index); const active = runState.running && runState.activeIndex === index; return <div className={`${complete ? "complete" : ""} ${active ? "active" : ""}`} key={step.id}><span>{complete ? <Check/> : active ? <LoaderCircle className="spin"/> : <Icon/>}</span><div><strong>{step.label}</strong><small>{step.description}</small></div></div>; })}</div>
    {runState.result && !runState.running && <div className="simulation-receipt"><Sparkles/><div><span>{runState.result.agent.name} earned</span><strong>{money(runState.result.task.budget)} USDC</strong></div><b>REP {runState.result.agent.reputation}</b></div>}
    {runState.error && <p className="simulator-error">{runState.error}</p>}
    <div className="simulation-stats"><div><span>Adapter</span><strong>{economySimulator.mode.toUpperCase()}</strong></div><div><span>Open opportunity</span><strong>{money(openValue)}</strong></div></div>
    <button className="simulation-action simulation-button" onClick={run} disabled={runState.running}><Sparkles size={14}/>{runState.running ? `Executing step ${runState.activeIndex + 1} of ${ECONOMY_STEPS.length}` : "Run Economy Simulation"}</button>
  </section>;
}
