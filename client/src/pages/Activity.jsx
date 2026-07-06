import { ExternalLink } from "lucide-react";
import { ArcAgentInfrastructureLayer } from "../components/ArcAgentInfrastructureLayer";
import { ActivityList } from "../components/ActivityList";
import { EmptyState, Loading, PageTitle } from "../components/PageElements";
import { useACP } from "../context/ACPContext";

export function ActivityPage(){const{activity,loading,refresh}=useACP();if(loading)return <Loading/>;return <div className="page"><PageTitle eyebrow="Protocol events" title="Activity feed" subtitle="An auditable stream of identity, task, verification, and settlement events."/><section className="panel full-activity"><div className="activity-summary"><div><strong>{activity.length}</strong><span>Recent events</span></div><div><strong>{activity.filter(i=>i.txHash).length}</strong><span>Arc transactions</span></div><div><strong>100%</strong><span>Event coverage</span></div><a href="https://testnet.arcscan.app" target="_blank" rel="noreferrer">Open ArcScan <ExternalLink size={14}/></a></div>{activity.length?<ActivityList activity={activity}/>:<EmptyState title="No activity yet.">Run the demo or create a task to generate identity, escrow, verification, settlement, and reputation events.</EmptyState>}</section><ArcAgentInfrastructureLayer compact context="activity" onRefresh={refresh}/></div>}
