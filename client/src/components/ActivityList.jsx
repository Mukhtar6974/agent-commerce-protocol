import { Bot, BrainCircuit, CheckCircle2, CircleDollarSign, Cpu, EyeOff, FileCheck2, FileSignature, Gauge, Handshake, LockKeyhole, MessageSquareText, Search, ShieldAlert, Star, UserRoundPlus, WalletCards, Zap } from "lucide-react";
import { formatRelative } from "../lib/format";

const icons = { AGENT_REGISTERED: UserRoundPlus, TASK_CREATED: Bot, TASK_DISCOVERED: Search, MATCH_CONFIRMED: BrainCircuit, TASK_EVALUATED: Gauge, NEGOTIATION_STARTED: MessageSquareText, COUNTER_OFFERED: Handshake, TASK_ACCEPTED: Bot, ESCROW_CREATED: FileSignature, ESCROW_RELEASED: CircleDollarSign, SETTLEMENT_COMPLETED: CircleDollarSign, COMPLIANCE_CHECKED: ShieldAlert, WALLET_CONNECTED: WalletCards, ESCROW_LOCKED: LockKeyhole, TASK_COMPLETED: FileCheck2, TASK_VERIFIED: CheckCircle2, PAYMENT_RELEASED: CircleDollarSign, REPUTATION_UPDATED: Star, TREASURY_UPDATED: WalletCards, SETTLEMENT_RECORDED: CircleDollarSign, MICRO_PAYMENTS_COMPLETED: Zap, MICRO_SETTLEMENT_CONFIRMED: Zap, ENTERPRISE_DEMO_STARTED: Bot, ORCHESTRATION_EVENT: BrainCircuit, NEGOTIATION_BATCH_COMPLETED: MessageSquareText, ESCROW_BATCH_LOCKED: LockKeyhole, ENTERPRISE_SETTLEMENT_COMPLETED: CircleDollarSign, REPUTATION_BATCH_UPDATED: Star, PRIVACY_UPDATED: EyeOff, PROTOCOL_METRICS_UPDATED: Cpu, DISPUTE_OPENED: ShieldAlert };
const statuses = { TASK_ACCEPTED: ["ACCEPTED", "blue"], MATCH_CONFIRMED: ["MATCH", "violet"], TASK_EVALUATED: ["SCORED", "violet"], NEGOTIATION_STARTED: ["NEGOTIATING", "amber"], COUNTER_OFFERED: ["COUNTER", "amber"], TASK_COMPLETED: ["PROOF", "green"], ESCROW_CREATED: ["CREATED", "violet"], ESCROW_RELEASED: ["RELEASED", "green"], SETTLEMENT_COMPLETED: ["SETTLED", "green"], COMPLIANCE_CHECKED: ["POLICY", "blue"], WALLET_CONNECTED: ["WALLET", "green"], ESCROW_LOCKED: ["FUNDED", "amber"], TASK_VERIFIED: ["VERIFIED", "green"], PAYMENT_RELEASED: ["SETTLED", "green"], REPUTATION_UPDATED: ["TRUST +", "amber"], TREASURY_UPDATED: ["TREASURY", "blue"], SETTLEMENT_RECORDED: ["RECORDED", "green"], MICRO_PAYMENTS_COMPLETED: ["MICRO", "green"], MICRO_SETTLEMENT_CONFIRMED: ["MICRO", "green"], ENTERPRISE_DEMO_STARTED: ["ENTERPRISE", "violet"], ORCHESTRATION_EVENT: ["ORCH", "blue"], NEGOTIATION_BATCH_COMPLETED: ["500", "amber"], ESCROW_BATCH_LOCKED: ["100", "amber"], ENTERPRISE_SETTLEMENT_COMPLETED: ["1000", "green"], REPUTATION_BATCH_UPDATED: ["TRUST +", "green"], PRIVACY_UPDATED: ["PRIVACY", "violet"], PROTOCOL_METRICS_UPDATED: ["UPDATED", "blue"], DISPUTE_OPENED: ["DISPUTED", "red"], TASK_DISCOVERED: ["MATCHED", "blue"], TASK_CREATED: ["CREATED", "blue"] };

export function ActivityList({ activity, compact = false }) {
  return <div className={`activity-list ${compact ? "compact" : ""}`}>
    {activity.map((item) => {
      const Icon = icons[item.type] || Bot;
      const [label, tone] = statuses[item.type] || ["EVENT", "neutral"];
      return <div className="activity-item" key={item.id}>
        <div className={`activity-icon ${item.type.toLowerCase()}`}><Icon size={17} /></div>
        <div className="activity-copy"><div className="activity-title"><strong>{item.title}</strong><b className={`event-badge ${tone}`}>{label}</b></div><span>{item.detail}</span></div>
        <time>{formatRelative(item.createdAt)}</time>
      </div>;
    })}
  </div>;
}
