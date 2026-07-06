import { Activity, BarChart3, Code2, FileText, HeartPulse, LockKeyhole, ShieldCheck, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { IntegrationStatusPanel } from "../components/IntegrationStatusPanel";
import { Loading, PageTitle } from "../components/PageElements";
import { useACP } from "../context/ACPContext";

const advancedLinks = [
  ["/app/activity", "API logs", "Raw activity events and protocol messages.", Activity],
  ["/app/transactions", "Raw transaction logs", "Settlement hashes, counterparties, privacy, and compliance state.", WalletCards],
  ["/app/reputation", "Reputation diagnostics", "Trust scores, completed work, and reputation model.", ShieldCheck],
  ["/app/escrow", "Escrow diagnostics", "Detailed escrow state, release, dispute, and settlement actions.", LockKeyhole],
  ["/app/demo", "Demo flow", "Full autonomous transaction walkthrough.", FileText],
  ["/app/analytics", "Advanced analytics", "Charts and protocol telemetry for deeper review.", BarChart3],
];

const diagnostics = [
  ["API logs", "Backend activity and server-sent event payloads."],
  ["Arc events", "Escrow, settlement, finality, and reputation events."],
  ["Circle events", "USDC payment and gas payment adapter events."],
  ["Mock adapter status", "Fallback state until real contracts and keys are configured."],
  ["Backend diagnostics", "Runtime health, adapter readiness, and error state."],
  ["Compliance logs", "Pass, flag, and block decisions from policy checks."],
];

export function DeveloperMode() {
  const { loading } = useACP();
  if (loading) return <Loading/>;

  return <div className="page executive-terminal developer-mode-page">
    <PageTitle
      eyebrow="Advanced"
      title="Developer Mode"
      subtitle="Technical diagnostics, raw events, mock adapter state, and integration readiness live here so the main product stays simple."
      action={<Link className="primary-button small" to="/app/dashboard">Back to Dashboard</Link>}
    />

    <section className="panel developer-mode-shell open-panel">
      <div className="panel-head"><h2>Diagnostics</h2><span>Advanced / technical</span></div>
      <div className="developer-diagnostics-grid">
        {diagnostics.map(([title, description]) => <article key={title}>
          <Code2 size={15}/>
          <strong>{title}</strong>
          <span>{description}</span>
        </article>)}
      </div>
    </section>

    <IntegrationStatusPanel/>

    <section className="panel advanced-pages-panel">
      <div className="panel-head"><h2>Advanced pages</h2><span>Raw details and protocol internals</span></div>
      <div className="advanced-page-grid">
        {advancedLinks.map(([to, title, description, Icon]) => <Link to={to} key={to}>
          <Icon size={17}/>
          <div><strong>{title}</strong><span>{description}</span></div>
        </Link>)}
      </div>
    </section>

    <section className="panel developer-note">
      <HeartPulse/>
      <div>
        <strong>Mock-to-real boundary</strong>
        <p>ACP runs safely in mock mode by default. Real Arc contract writes and Circle USDC execution can replace the adapters after contracts, signer policy, and credentials are configured.</p>
      </div>
    </section>
  </div>;
}
