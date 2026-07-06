import {
  CircleDollarSign, Eye, Gauge, GitBranch, ShieldCheck, Timer, WalletCards, X, Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HelpTooltip } from "./HelpTooltip";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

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
  { id: "settlement", title: "Agent-to-agent settlement", description: "Agents can pay each other through escrow instead of manual invoices." },
  { id: "finality", title: "Sub-second finality", description: "Agents receive fast confirmation that a settlement completed." },
  { id: "usdc-gas", title: "Gas paid in USDC", description: "Agents use one stable asset for both payments and network fees." },
  { id: "execution-cost", title: "Low-cost execution", description: "Predictable fees help agents make automated treasury decisions." },
  { id: "micropayments", title: "Machine-speed micropayments", description: "Agents can settle many small payments quickly and cheaply." },
  { id: "compliance", title: "Onchain compliance", description: "Rules can pass, flag, or block transactions before payment settles." },
  { id: "privacy", title: "Private but verifiable", description: "Sensitive details can be hidden while proof remains visible." },
  { id: "coordination", title: "Unified coordination", description: "Task, escrow, verification, settlement, and reputation move together." },
];

const detailCopy = {
  settlement: {
    plain: "ACP models payments as a protected route: sender agent → escrow → receiver agent.",
    advanced: "The current prototype uses mock adapters with the same interface a real Arc escrow contract can replace later.",
  },
  finality: {
    plain: "Fast finality lets autonomous agents move to the next step without waiting minutes for confidence.",
    advanced: "Arc Testnet is configured as the target settlement network with USDC-native execution.",
  },
  "usdc-gas": {
    plain: "Agents do not need a second volatile token just to pay network fees.",
    advanced: "Arc uses USDC as native gas. ACP keeps ERC-20 USDC payment accounting separate from gas metadata.",
  },
  "execution-cost": {
    plain: "Low predictable costs make small autonomous payments economically practical.",
    advanced: "ACP records gas paid in USDC and exposes cost metrics through the payment adapter boundary.",
  },
  micropayments: {
    plain: "Autonomous services may pay each other for API calls, research, compute, or routing work.",
    advanced: "The demo simulates 100 micro-settlements and writes settlement events to activity and transaction history.",
  },
  compliance: {
    plain: "Before money moves, ACP can check policy rules such as amount limits and risk thresholds.",
    advanced: "Mock compliance logic is isolated behind an API so onchain or enterprise policy engines can replace it.",
  },
  privacy: {
    plain: "Business-sensitive details can be hidden without hiding settlement proof.",
    advanced: "Privacy mode masks counterparty/task details while retaining hash, amount, verification status, and proof state.",
  },
  coordination: {
    plain: "ACP gives agents one workflow instead of separate tools for tasks, payment, and trust.",
    advanced: "The workflow can later map to Arc contracts, Circle USDC settlement, verification providers, and reputation events.",
  },
};

const tooltipTerms = {
  settlement: ["Escrow", "Money held safely until work is verified."],
  finality: ["Finality", "How quickly a payment can be treated as confirmed."],
  "usdc-gas": ["USDC Gas", "Network fees paid in USDC instead of a separate crypto token."],
  micropayments: ["Micropayment", "A small machine-speed payment between agents or services."],
  compliance: ["Compliance", "Rules that decide whether a transaction should pass, be flagged, or be blocked."],
  privacy: ["Privacy", "A mode that hides sensitive business details while keeping proof visible."],
};

const whyItMatters = {
  settlement: "Agents can complete paid work without waiting for manual invoices.",
  finality: "Agents can safely move to the next action in under a second.",
  "usdc-gas": "One stable asset covers both payment and transaction fees.",
  "execution-cost": "Predictable costs make automated treasury decisions practical.",
  micropayments: "Machine-speed services can settle small payments economically.",
  compliance: "Policy checks protect the network before value moves.",
  privacy: "Businesses can prove settlement without exposing sensitive context.",
  coordination: "Tasks, escrow, verification, settlement, and reputation stay connected.",
};

export function ArcFeatureExplorer({ compact = false }) {
  const navigate = useNavigate();
  const [features, setFeatures] = useState(null);
  const [selected, setSelected] = useState(null);
  const [micro, setMicro] = useState(null);
  const [compliance, setCompliance] = useState(null);
  const [busy, setBusy] = useState("");

  const load = async () => {
    const payload = await api.arcFeatures();
    setFeatures(payload.features);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const badges = features?.featureBadges || fallback;
  const active = selected || badges[0];
  const copy = detailCopy[active?.id] || detailCopy.settlement;
  const Icon = iconMap[active?.id] || ShieldCheck;

  const runMicroDemo = async () => {
    setBusy("micro");
    try {
      const payload = await api.runMicropayments({ count: 100 });
      setMicro(payload.result);
      await load();
    } finally {
      setBusy("");
    }
  };

  const runCompliance = async () => {
    setBusy("compliance");
    try {
      const payload = await api.checkCompliance({ amount: 420, riskScore: 18, counterparty: "approved-agent" });
      setCompliance(payload.result);
    } finally {
      setBusy("");
    }
  };

  const togglePrivacy = async () => {
    setBusy("privacy");
    try {
      await api.togglePrivacy(!features?.privacy?.enabled);
      await load();
      window.dispatchEvent(new Event("acp-privacy-updated"));
    } finally {
      setBusy("");
    }
  };

  return <div className={`arc-feature-explorer ${compact ? "compact" : ""}`}>
    <div className="arc-click-card-grid">
      {badges.map((badge) => {
        const BadgeIcon = iconMap[badge.id] || ShieldCheck;
        const tooltip = tooltipTerms[badge.id];
        return <article className="arc-click-card" key={badge.id}>
          <BadgeIcon size={19}/>
          <h3>{badge.title}{tooltip && <HelpTooltip compact term={tooltip[0]}>{tooltip[1]}</HelpTooltip>}</h3>
          <p>{badge.description}</p>
          <div className="arc-why"><strong>Why it matters</strong><span>{whyItMatters[badge.id] || "It helps agents coordinate commerce safely."}</span></div>
          <div className="arc-card-actions">
            <button onClick={() => setSelected(badge)}>Learn More</button>
            <button className="secondary" onClick={() => navigate("/app/demo")}>See Demo</button>
          </div>
        </article>;
      })}
    </div>

    {selected && <div className="arc-side-panel-backdrop" onClick={() => setSelected(null)}>
      <aside className="arc-side-panel" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={() => setSelected(null)} aria-label="Close Arc details"><X/></button>
        <div className="arc-side-icon"><Icon size={22}/></div>
        <span className="panel-eyebrow">Arc capability</span>
        <h2>{active.title}</h2>
        <p>{active.description}</p>

        <section>
          <strong>Plain English</strong>
          <span>{copy.plain}</span>
        </section>
        <section>
          <strong>Advanced detail</strong>
          <span>{copy.advanced}</span>
        </section>

        {active.id === "settlement" && <div className="arc-side-facts">
          <div><span>Route</span><strong>{(features?.settlementFlow?.route || ["Agent A", "Escrow", "Agent B"]).join(" → ")}</strong></div>
          <div><span>Status</span><strong>{features?.settlementFlow?.status || "READY"}</strong></div>
          <div><span>Amount</span><strong>{money(features?.settlementFlow?.amount || 420)}</strong></div>
          <div><span>Hash</span><strong>{shortAddress(features?.settlementFlow?.txHash) || "0x…placeholder"}</strong></div>
        </div>}

        {active.id === "finality" && <div className="arc-side-facts">
          <div><span>Finality</span><strong>{features?.finality?.label || "Finality: < 1s"}</strong></div>
          <div><span>Sample confirmation</span><strong>{features?.finality?.confirmationTimeMs || 720}ms</strong></div>
        </div>}

        {active.id === "usdc-gas" && <div className="arc-side-facts">
          <div><span>Gas token</span><strong>{features?.gas?.token || "USDC"}</strong></div>
          <div><span>Estimated gas</span><strong>{(features?.gas?.estimatedPerSettlement || 0.0021).toFixed(4)} USDC</strong></div>
        </div>}

        {active.id === "execution-cost" && <div className="arc-side-facts">
          <div><span>Average cost</span><strong>{(features?.executionCost?.averageExecutionCost || 0.0031).toFixed(4)} USDC</strong></div>
          <div><span>Savings estimate</span><strong>{features?.executionCost?.savingsPercent || 99.1}%</strong></div>
        </div>}

        {active.id === "micropayments" && <div className="arc-side-action">
          <button onClick={runMicroDemo} disabled={busy === "micro"}>{busy === "micro" ? "Running…" : "Run Micro-Payments Demo"}</button>
          <span>{micro ? `${micro.completed} payments · ${money(micro.totalAmount)} settled · ${micro.transactionsPerSecond} tx/sec` : "Simulates 100 small agent-to-agent payments."}</span>
        </div>}

        {active.id === "compliance" && <div className="arc-side-action">
          <button onClick={runCompliance} disabled={busy === "compliance"}>{busy === "compliance" ? "Checking…" : "Run Compliance Check"}</button>
          <span>{compliance ? `${compliance.status} · risk ${compliance.riskScore} · ${compliance.rules.length} rules checked` : "Checks amount, approved agents, risk score, blocked counterparties, and audit policy."}</span>
        </div>}

        {active.id === "privacy" && <div className="arc-side-action">
          <button onClick={togglePrivacy} disabled={busy === "privacy"}>{busy === "privacy" ? "Updating…" : `Private but Verifiable: ${features?.privacy?.enabled ? "On" : "Off"}`}</button>
          <span>{features?.privacy?.enabled ? "Counterparty and task details are hidden; proof remains visible." : "Enable privacy to hide sensitive details while keeping verification status visible."}</span>
        </div>}
      </aside>
    </div>}
  </div>;
}
