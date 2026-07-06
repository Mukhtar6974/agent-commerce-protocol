import { BarChart3, Bot, BriefcaseBusiness, Code2, CreditCard, Gauge, Menu, Network, Settings as SettingsIcon, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useACP } from "../context/ACPContext";
import { GuidedExperience } from "./GuidedExperience";
import { WalletConnection } from "./WalletConnection";

const links = [
  ["/app/dashboard", "Dashboard", Gauge, "dashboard"],
  ["/app/agents", "Agents", Bot, "agents"],
  ["/app/tasks", "Tasks", BriefcaseBusiness, "tasks"],
  ["/app/payments", "Payments", CreditCard, "payments"],
  ["/app/arc-infrastructure", "Arc Infrastructure", Network, "arc"],
  ["/app/analytics", "Analytics", BarChart3, "analytics"],
  ["/app/settings", "Settings", SettingsIcon, "settings"],
  ["/app/developer-mode", "Developer Mode", Code2, "developer"],
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { health, error } = useACP();
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Network size={19} /></div><div><strong>ACP</strong><span>Agent Commerce Protocol</span></div></div>
      <button className="close-menu" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X /></button>
      <p className="nav-label">Workspace</p>
      <nav>{links.map(([to, label, Icon, tourId]) => <NavLink data-tour-id={tourId} key={to} to={to} onClick={() => setMobileOpen(false)}><Icon size={18} />{label}</NavLink>)}</nav>
      <div className="network-card"><div><ShieldCheck size={16} /><strong>Arc Testnet</strong></div><span className={error ? "offline" : "online"}>{error ? "API disconnected" : `${health?.arc?.mode || "mock"} mode · USDC fees · fast settlement`}</span></div>
    </aside>
    <div className="app-content">
      <header className="topbar"><button className="menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu /></button><div className="topbar-spacer"/><div className="arc-pill"><i /> Arc ready · USDC settlement</div><WalletConnection/></header>
      <main><Outlet /></main>
    </div>
    <GuidedExperience/>
  </div>;
}
