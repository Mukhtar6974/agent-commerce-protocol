import { Bell, Code2, Moon, SlidersHorizontal, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { Loading, PageTitle } from "../components/PageElements";
import { WalletConnection } from "../components/WalletConnection";
import { useACP } from "../context/ACPContext";

const groups = [
  { title: "General", description: "Restart onboarding and choose how ACP introduces the workflow.", icon: SlidersHorizontal, action: "Restart guided tour" },
  { title: "Wallet", description: "Connect a wallet and confirm Arc network readiness.", icon: WalletCards, wallet: true },
  { title: "Theme", description: "Dark executive terminal theme is active for this demo.", icon: Moon, status: "Dark mode" },
  { title: "Notifications", description: "Activity, settlement, and compliance alerts are enabled for demo events.", icon: Bell, status: "Demo alerts enabled" },
  { title: "Developer Mode", description: "Open logs, adapter status, backend diagnostics, and raw protocol events.", icon: Code2, developer: true },
];

export function Settings() {
  const { loading } = useACP();
  if (loading) return <Loading/>;

  return <div className="page executive-terminal settings-page">
    <PageTitle
      eyebrow="Settings"
      title="Settings"
      subtitle="Simple product preferences stay here. Technical details are separated into Developer Mode."
      action={<button className="primary-button small" onClick={() => window.dispatchEvent(new Event("acp-start-tour"))}>Restart guided tour</button>}
    />

    <section className="settings-group-grid" aria-label="Settings groups">
      {groups.map(({ title, description, icon: Icon, action, status, wallet, developer }) => <article className="settings-group-card" key={title}>
        <Icon size={18}/>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
          {wallet ? <WalletConnection/> : developer ? <Link className="secondary-button restart-tour-button" to="/app/developer-mode">Open Developer Mode</Link> : action ? <button className="secondary-button restart-tour-button" onClick={() => window.dispatchEvent(new Event("acp-start-tour"))}>{action}</button> : <span>{status}</span>}
        </div>
      </article>)}
    </section>
  </div>;
}
