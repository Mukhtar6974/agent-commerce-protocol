import { Award, CheckCircle2, ShieldAlert, Star } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const tooltipStyle = { background: "#0c111b", border: "1px solid #293248", borderRadius: 10 };

export function TrustIntelligence({ agents, tasks, stats, reputationByAgent = {} }) {
  const verified = tasks.filter((task) => task.verification).length;
  const passed = tasks.filter((task) => task.verification?.decision === "VERIFIED").length;
  const disputes = tasks.filter((task) => task.status === "DISPUTED").length;
  const verificationRate = verified ? Math.round(passed / verified * 100) : 100;
  const disputeRate = tasks.length ? Number((disputes / tasks.length * 100).toFixed(1)) : 0;
  const ranking = [...agents].map((agent) => ({ ...agent, liveScore: Math.min(100, Number((agent.reputation + (reputationByAgent[agent.id] || 0)).toFixed(1))) })).sort((a, b) => b.liveScore - a.liveScore);
  const chart = ranking.map((agent) => ({ name: agent.name.split(" ")[0], score: agent.liveScore }));

  return <section className="panel trust-intelligence span-7">
    <div className="terminal-panel-head"><div><span className="panel-eyebrow">Trust intelligence</span><h2>Autonomous risk and reputation</h2></div><span className="score-chip">NETWORK {stats.averageReputation}</span></div>
    <div className="trust-kpis"><div><Star/><span>Network trust</span><strong>{stats.averageReputation}</strong></div><div><CheckCircle2/><span>Verification success</span><strong>{verificationRate}%</strong></div><div><ShieldAlert/><span>Dispute rate</span><strong>{disputeRate}%</strong></div><div><Award/><span>Average reputation</span><strong>{stats.averageReputation}</strong></div></div>
    <div className="trust-content"><div className="trust-chart"><ResponsiveContainer width="100%" height={150}><BarChart data={chart} layout="vertical" margin={{left:0,right:10}}><CartesianGrid stroke="#1d2534" horizontal={false}/><XAxis type="number" domain={[0,100]} hide/><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={55} tick={{fill:"#8490a5",fontSize:9}}/><Tooltip contentStyle={tooltipStyle}/><Bar dataKey="score" fill="#7182ff" radius={[0,5,5,0]} barSize={9}/></BarChart></ResponsiveContainer></div><div className="trusted-ranking"><span>Trusted agent rankings</span>{ranking.slice(0,3).map((agent,index)=><div key={agent.id}><b>0{index+1}</b><div><strong>{agent.name}</strong><small>{agent.completedTasks} verified outcomes</small></div><em>{agent.liveScore}</em></div>)}</div></div>
  </section>;
}

