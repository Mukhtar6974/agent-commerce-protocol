import { CircleDollarSign, Eye, Gauge, GitBranch, LockKeyhole, ShieldCheck, Timer, WalletCards, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

const iconMap = {
  settlement: WalletCards,
  finality: Timer,
  "usdc-gas": CircleDollarSign,
  "execution-cost": Gauge,
  micropayments: Zap,
  compliance: ShieldCheck,
  privacy: Eye,
  coordination: GitBranch,
};

const fallback = [
  { id: "settlement", title: "Agent-to-agent settlement", description: "Agent A → Escrow → Agent B settlement flow." },
  { id: "finality", title: "Sub-second finality", description: "Fast confirmation windows for autonomous commerce." },
  { id: "usdc-gas", title: "Gas paid in USDC", description: "No second volatile gas token for agents." },
  { id: "execution-cost", title: "Predictable low cost", description: "Estimated cost per settlement is visible upfront." },
  { id: "micropayments", title: "Machine-speed micropayments", description: "Low-value payments between autonomous services." },
  { id: "compliance", title: "Programmable compliance", description: "Rules pass, flag, or block payments." },
  { id: "privacy", title: "Private but verifiable", description: "Hide sensitive details while keeping proof visible." },
  { id: "coordination", title: "Unified coordination", description: "One lifecycle from task to reputation." },
];

export function ArcFeatureBadges({ title = "Arc Agent-Friendly Infrastructure", compact = false }) {
  const [features, setFeatures] = useState(null);

  useEffect(() => {
    api.arcFeatures().then((payload) => setFeatures(payload.features)).catch(() => {});
  }, []);

  const badges = features?.featureBadges || fallback;
  return <section className={`panel arc-badges-panel ${compact ? "compact" : ""}`}>
    <div className="terminal-panel-head"><div><span className="panel-eyebrow">Arc-native primitives</span><h2>{title}</h2></div><span className="score-chip"><LockKeyhole size={12}/> USDC gas</span></div>
    <div className="arc-badge-grid">
      {badges.map((badge) => {
        const Icon = iconMap[badge.id] || ShieldCheck;
        return <article className="arc-badge-card" key={badge.id}><Icon/><div><strong>{badge.title}</strong><span>{badge.description}</span></div></article>;
      })}
    </div>
  </section>;
}
