import { Link } from "react-router-dom";
import { ArcFeatureExplorer } from "../components/ArcFeatureExplorer";
import { HelpTooltip } from "../components/HelpTooltip";
import { Loading, PageTitle } from "../components/PageElements";
import { useACP } from "../context/ACPContext";

export function ArcInfrastructure() {
  const { loading } = useACP();
  if (loading) return <Loading/>;
  return <div className="page executive-terminal arc-simple-page">
    <PageTitle
      eyebrow="Arc Infrastructure"
      title="Arc capabilities for autonomous commerce"
      subtitle="Eight simple product capabilities explain why ACP is built around fast settlement, USDC gas, low costs, compliance, privacy, and coordination."
      action={<Link className="primary-button small" to="/app/demo">See Demo</Link>}
    />

    <section className="panel ux-helper-panel">
      <strong>How to read this page <HelpTooltip compact term="Arc Infrastructure">The payment and coordination layer ACP uses to help agents settle work quickly with USDC-native execution.</HelpTooltip></strong>
      <span>Start with the cards. Click Learn More only when you want deeper detail; use See Demo to watch the workflow.</span>
    </section>

    <ArcFeatureExplorer/>
  </div>;
}
