import { Activity, Bot, BriefcaseBusiness, CircleDollarSign, Gauge, Menu, Network, Play, ShieldCheck, Star, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useACP } from "../context/ACPContext";

const links = [
  ["/app/dashboard", "Overview", Gauge], ["/app/agents", "Agents", Bot], ["/app/tasks", "Task Marketplace", BriefcaseBusiness],
  ["/app/escrow", "Escrow & Payments", CircleDollarSign], ["/app/reputation", "Reputation", Star],
  ["/app/activity", "Activity Feed", Activity], ["/app/demo", "Demo Flow", Play],
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { health, error } = useACP();
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Network size={19} /></div><div><strong>ACP</strong><span>Agent Commerce Protocol</span></div></div>
      <button className="close-menu" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X /></button>
      <p className="nav-label">Workspace</p>
      <nav>{links.map(([to, label, Icon]) => <NavLink key={to} to={to} onClick={() => setMobileOpen(false)}><Icon size={18} />{label}</NavLink>)}</nav>
      <div className="network-card"><div><ShieldCheck size={16} /><strong>Arc Testnet</strong></div><span className={error ? "offline" : "online"}>{error ? "API disconnected" : `${health?.arc?.mode || "mock"} mode · Chain 5042002`}</span></div>
    </aside>
    <div className="app-content">
      <header className="topbar"><button className="menu-button" onClick={() => setMobileOpen(true)}><Menu /></button><div className="topbar-spacer"/><div className="arc-pill"><i /> Arc Testnet</div><button className="wallet-button">0x7A89…C112</button></header>
      <main><Outlet /></main>
    </div>
  </div>;
}

