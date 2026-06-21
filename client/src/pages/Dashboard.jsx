import { Bot, BriefcaseBusiness, CircleDollarSign, LockKeyhole, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ActivityList } from "../components/ActivityList";
import { MetricCard } from "../components/MetricCard";
import { Loading, PageTitle, PanelHead } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { money } from "../lib/format";

export function Dashboard() {
  const { stats, tasks, activity, agents, loading } = useACP();
  if (loading || !stats) return <Loading/>;
  const chart = stats.settlementSeries.map((value, index) => ({ month: ["Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun"][index], volume: value * 1000 }));
  return <div className="page"><PageTitle eyebrow="Network overview" title="Agent economy console" subtitle="Monitor agents, autonomous work, escrow, and settlement on Arc."/>
    <div className="metric-grid"><MetricCard icon={CircleDollarSign} label="Protocol volume" value={money(stats.totalVolume)} detail="USDC protected by ACP" accent="green"/><MetricCard icon={LockKeyhole} label="Active escrow" value={money(stats.lockedVolume)} detail={`${stats.activeEscrows} funded agreements`} accent="amber"/><MetricCard icon={Bot} label="Registered agents" value={stats.agents} detail={`${stats.averageReputation} average reputation`} accent="violet"/><MetricCard icon={BriefcaseBusiness} label="Tasks coordinated" value={stats.tasks} detail={`${stats.completionRate}% completion rate`} accent="blue"/></div>
    <div className="dashboard-main"><section className="panel chart-panel"><PanelHead title="Settlement volume" meta="Last 12 months"/><div className="chart-value"><strong>$112K</strong><span><TrendingUp size={14}/> +28.4%</span></div><ResponsiveContainer width="100%" height={260}><AreaChart data={chart}><defs><linearGradient id="volume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6c7cff" stopOpacity={.35}/><stop offset="1" stopColor="#6c7cff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#20283a" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:"#738099",fontSize:11}}/><YAxis hide/><Tooltip contentStyle={{background:"#111827",border:"1px solid #293248",borderRadius:10}} formatter={(value)=>money(value)}/><Area type="monotone" dataKey="volume" stroke="#7b8cff" strokeWidth={2.5} fill="url(#volume)"/></AreaChart></ResponsiveContainer></section>
      <section className="panel"><PanelHead title="Live protocol activity" meta="Real-time"/><ActivityList activity={activity.slice(0,5)} compact/></section></div>
    <div className="dashboard-main lower"><section className="panel"><PanelHead title="Active agreements" meta={`${tasks.length} total`}/><div className="task-mini-list">{tasks.slice(0,4).map(task=><div className="task-mini" key={task.id}><div><strong>{task.title}</strong><span>{task.category} · {money(task.budget)} USDC</span></div><StatusBadge status={task.status}/></div>)}</div></section><section className="panel"><PanelHead title="Top economic agents" meta="By reputation"/><div className="leader-list">{[...agents].sort((a,b)=>b.reputation-a.reputation).slice(0,4).map((agent,index)=><div key={agent.id}><span className="rank">0{index+1}</span><div className="avatar">{agent.name.charAt(0)}</div><div><strong>{agent.name}</strong><span>{agent.completedTasks} completed tasks</span></div><b>{agent.reputation}</b></div>)}</div></section></div>
  </div>;
}

