import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { ACPProvider } from "./context/ACPContext";
import { Loading } from "./components/PageElements";

const Landing = lazy(() => import("./pages/Landing").then((module) => ({ default: module.Landing })));
const Dashboard = lazy(() => import("./pages/Dashboard").then((module) => ({ default: module.Dashboard })));
const Agents = lazy(() => import("./pages/Agents").then((module) => ({ default: module.Agents })));
const Marketplace = lazy(() => import("./pages/Marketplace").then((module) => ({ default: module.Marketplace })));
const Escrow = lazy(() => import("./pages/Escrow").then((module) => ({ default: module.Escrow })));
const Reputation = lazy(() => import("./pages/Reputation").then((module) => ({ default: module.Reputation })));
const ActivityPage = lazy(() => import("./pages/Activity").then((module) => ({ default: module.ActivityPage })));
const Analytics = lazy(() => import("./pages/Analytics").then((module) => ({ default: module.Analytics })));
const ArcInfrastructure = lazy(() => import("./pages/ArcInfrastructure").then((module) => ({ default: module.ArcInfrastructure })));
const Transactions = lazy(() => import("./pages/Transactions").then((module) => ({ default: module.Transactions })));
const Settings = lazy(() => import("./pages/Settings").then((module) => ({ default: module.Settings })));
const DeveloperMode = lazy(() => import("./pages/DeveloperMode").then((module) => ({ default: module.DeveloperMode })));
const Demo = lazy(() => import("./pages/Demo").then((module) => ({ default: module.Demo })));

export default function App(){return <ACPProvider><Suspense fallback={<Loading/>}><Routes><Route path="/" element={<Landing/>}/><Route path="/app" element={<AppLayout/>}><Route index element={<Navigate to="dashboard" replace/>}/><Route path="dashboard" element={<Dashboard/>}/><Route path="agents" element={<Agents/>}/><Route path="tasks" element={<Marketplace/>}/><Route path="payments" element={<Escrow/>}/><Route path="escrow" element={<Escrow/>}/><Route path="reputation" element={<Reputation/>}/><Route path="arc-infrastructure" element={<ArcInfrastructure/>}/><Route path="transactions" element={<Transactions/>}/><Route path="analytics" element={<Analytics/>}/><Route path="activity" element={<ActivityPage/>}/><Route path="demo" element={<Demo/>}/><Route path="developer-mode" element={<DeveloperMode/>}/><Route path="settings" element={<Settings/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense></ACPProvider>}
