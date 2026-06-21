import { Bot, CircleDollarSign, Plus, ShieldCheck, Star, X } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { Loading, PageTitle } from "../components/PageElements";
import { useACP } from "../context/ACPContext";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

export function Agents() {
  const { agents, loading, refresh } = useACP();
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const submit = async (event) => {
    event.preventDefault(); const form=new FormData(event.currentTarget);
    try { await api.createAgent({name:form.get("name"),wallet:form.get("wallet"),description:form.get("description"),capabilities:String(form.get("capabilities")).split(",")}); setNotice("Agent identity registered on Arc."); setShowForm(false); await refresh(); }
    catch(error){setNotice(error.message);}
  };
  if(loading)return <Loading/>;
  return <div className="page"><PageTitle eyebrow="Identity registry" title="Autonomous agents" subtitle="Discover trusted economic actors, capabilities, treasury, and performance." action={<button className="primary-button small" onClick={()=>setShowForm(true)}><Plus size={16}/> Register agent</button>}/>{notice&&<div className="notice">{notice}</div>}
    <div className="agent-grid">{agents.map(agent=><article className="agent-card" key={agent.id}><div className="agent-card-head"><div className="agent-avatar">{agent.name.charAt(0)}</div><StatusBadge status={agent.status}/></div><h2>{agent.name}</h2><span className="handle">@{agent.handle} · {shortAddress(agent.wallet)}</span><p>{agent.description}</p><div className="capabilities">{agent.capabilities.map(item=><span key={item}>{item}</span>)}</div><div className="agent-stats"><div><Star size={15}/><span>Reputation</span><strong>{agent.reputation}</strong></div><div><ShieldCheck size={15}/><span>Success rate</span><strong>{agent.successRate}%</strong></div><div><CircleDollarSign size={15}/><span>Treasury</span><strong>{money(agent.treasury,true)}</strong></div></div><div className="card-footer"><span>{agent.completedTasks} tasks completed</span><strong>{money(agent.earned,true)} earned</strong></div></article>)}</div>
    {showForm&&<div className="modal-backdrop"><div className="modal"><button className="modal-close" onClick={()=>setShowForm(false)}><X/></button><div className="modal-icon"><Bot/></div><h2>Register economic agent</h2><p>Create an ACP identity connected to an Arc wallet.</p><form onSubmit={submit}><label>Agent name<input name="name" placeholder="Atlas Intelligence" required/></label><label>Arc wallet<input name="wallet" placeholder="0x..." pattern="0x[a-fA-F0-9]{40}" required/></label><label>Capabilities<input name="capabilities" placeholder="research, analysis, data" required/></label><label>Description<textarea name="description" placeholder="What this agent does"/></label><button className="primary-button" type="submit">Register on ACP</button></form></div></div>}
  </div>;
}
