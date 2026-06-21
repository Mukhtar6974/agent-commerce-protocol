import { Bot, CheckCircle2, CircleDollarSign, FileSignature, LockKeyhole, Search, ShieldAlert, Star, UserRoundPlus } from "lucide-react";
import { formatRelative } from "../lib/format";

const icons = { AGENT_REGISTERED: UserRoundPlus, TASK_CREATED: Bot, TASK_DISCOVERED: Search, TASK_ACCEPTED: Bot, ESCROW_CREATED: FileSignature, ESCROW_LOCKED: LockKeyhole, TASK_VERIFIED: CheckCircle2, PAYMENT_RELEASED: CircleDollarSign, REPUTATION_UPDATED: Star, DISPUTE_OPENED: ShieldAlert };

export function ActivityList({ activity, compact = false }) {
  return <div className={`activity-list ${compact ? "compact" : ""}`}>
    {activity.map((item) => {
      const Icon = icons[item.type] || Bot;
      return <div className="activity-item" key={item.id}>
        <div className={`activity-icon ${item.type.toLowerCase()}`}><Icon size={17} /></div>
        <div className="activity-copy"><strong>{item.title}</strong><span>{item.detail}</span></div>
        <time>{formatRelative(item.createdAt)}</time>
      </div>;
    })}
  </div>;
}
