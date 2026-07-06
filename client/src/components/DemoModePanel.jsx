import { Activity, CircleDollarSign, LoaderCircle, Play, Sparkles, TrendingUp } from "lucide-react";
import { money } from "../lib/format";

export function DemoModePanel({ demo }) {
  return <section className={`demo-mode-panel ${demo.running ? "running" : ""}`}>
    <div className="demo-mode-copy"><span><Sparkles size={13}/> Presentation mode</span><h2>{demo.running ? "Autonomous economy in motion" : demo.completed ? "50 transactions simulated" : "Launch a 50-transaction agent economy"}</h2><p>Stream agent payments, escrow, trust, and settlement through the executive terminal.</p></div>
    <div className="demo-mode-metrics"><div><Activity/><span>Transactions</span><strong>{demo.completed}<small>/50</small></strong></div><div><CircleDollarSign/><span>Settlement</span><strong>{money(demo.settlementVolume, true)}</strong></div><div><TrendingUp/><span>Treasury growth</span><strong>+{money(demo.treasuryGrowth, true)}</strong></div></div>
    <button onClick={demo.run} disabled={demo.running}>{demo.running ? <LoaderCircle className="spin"/> : <Play/>}{demo.running ? `Simulating ${demo.completed} / 50` : demo.completed ? "Run Demo Again" : "Activate Demo Mode"}</button>
    <div className="demo-mode-progress"><i style={{ width: `${demo.progress}%` }}/></div>
  </section>;
}

