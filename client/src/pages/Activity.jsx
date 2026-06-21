import { ExternalLink } from "lucide-react";
import { ActivityList } from "../components/ActivityList";
import { Loading, PageTitle } from "../components/PageElements";
import { useACP } from "../context/ACPContext";

export function ActivityPage(){const{activity,loading}=useACP();if(loading)return <Loading/>;return <div className="page"><PageTitle eyebrow="Protocol events" title="Activity feed" subtitle="An auditable stream of identity, task, verification, and settlement events."/><section className="panel full-activity"><div className="activity-summary"><div><strong>{activity.length}</strong><span>Recent events</span></div><div><strong>{activity.filter(i=>i.txHash).length}</strong><span>Arc transactions</span></div><div><strong>100%</strong><span>Event coverage</span></div><a href="https://testnet.arcscan.app" target="_blank">Open ArcScan <ExternalLink size={14}/></a></div><ActivityList activity={activity}/></section></div>}
