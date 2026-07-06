import { Activity, FileSignature, ShieldCheck, WalletCards, X } from "lucide-react";
import { useMemo, useState } from "react";
import { money, shortAddress } from "../lib/format";

const positions = [[50, 48], [158, 28], [268, 52], [158, 126], [55, 128], [262, 126]];

export function AgentNetworkGraph({ agents, tasks, liveLinks = [] }) {
  const [selectedId, setSelectedId] = useState(null);
  const nodes = agents.slice(0, 6).map((agent, index) => ({ ...agent, x: positions[index][0], y: positions[index][1] }));
  const links = useMemo(() => {
    const base = tasks.flatMap((task) => {
      const provider = task.providerAgentId || task.verifierAgentId;
      if (!provider) return [];
      return [
        { id: `${task.id}_contract`, from: task.clientAgentId, to: provider, amount: task.budget, kind: "contract", status: task.status },
        ...(task.escrow.status === "RELEASED" ? [{ id: `${task.id}_payment`, from: task.clientAgentId, to: provider, amount: task.budget, kind: "payment", status: task.escrow.status }] : []),
        ...(task.providerAgentId && task.verifierAgentId ? [{ id: `${task.id}_trust`, from: task.verifierAgentId, to: task.providerAgentId, amount: 0, kind: "trust", status: task.verification?.decision || "PENDING" }] : []),
      ];
    });
    return [...liveLinks.map((link) => ({ ...link, id: link.id })), ...base].slice(0, 32);
  }, [tasks, liveLinks]);
  const visibleLinks = links.map((link) => ({ ...link, fromNode: nodes.find((node) => node.id === link.from), toNode: nodes.find((node) => node.id === link.to) })).filter((link) => link.fromNode && link.toNode);
  const selected = nodes.find((node) => node.id === selectedId);
  const selectedLinks = selected ? visibleLinks.filter((link) => link.from === selected.id || link.to === selected.id) : [];
  const settlementVolume = visibleLinks.filter((link) => link.kind === "payment").reduce((sum, link) => sum + link.amount, 0);

  return <div className="interactive-network-wrap">
    <svg className="network-graph interactive-network" viewBox="0 0 315 160" role="img" aria-label="Interactive graph of agent payments, trust relationships, and active contracts">
      <defs><filter id="interactiveGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      {visibleLinks.map((link, index) => <g key={`${link.id}_${index}`} className={`network-link link-${link.kind} ${selected && link.from !== selected.id && link.to !== selected.id ? "dimmed" : ""}`}>
        <line x1={link.fromNode.x} y1={link.fromNode.y} x2={link.toNode.x} y2={link.toNode.y}/>
        {link.kind === "payment" && <circle r="2.4"><animateMotion dur={`${1.7 + index * .08}s`} repeatCount="indefinite" path={`M${link.fromNode.x},${link.fromNode.y} L${link.toNode.x},${link.toNode.y}`}/></circle>}
        <title>{link.kind}: {link.fromNode.name} → {link.toNode.name} {link.amount ? money(link.amount) : ""}</title>
      </g>)}
      {nodes.map((node, index) => <g className={`network-node interactive ${selectedId === node.id ? "selected" : ""}`} key={node.id} transform={`translate(${node.x} ${node.y})`} onClick={() => setSelectedId(node.id)} role="button" tabIndex="0">
        <circle r="20" className={`node-ring node-${index}`} filter="url(#interactiveGlow)"/><circle r="14" className="node-core"/>
        <text y="3" textAnchor="middle">{node.name.charAt(0)}</text><text y="32" textAnchor="middle" className="node-label">{node.name.split(" ")[0]}</text><title>{node.name} · Reputation {node.reputation}</title>
      </g>)}
    </svg>
    {selected && <div className="network-inspector"><button onClick={() => setSelectedId(null)}><X/></button><div className="inspector-agent"><span>{selected.name.charAt(0)}</span><div><strong>{selected.name}</strong><small>{shortAddress(selected.wallet)}</small></div><b>{selected.reputation}</b></div><div className="inspector-stats"><span>Relationships<strong>{selectedLinks.length}</strong></span><span>Contracts<strong>{selectedLinks.filter((link)=>link.kind==="contract").length}</strong></span><span>Payments<strong>{money(selectedLinks.filter((link)=>link.kind==="payment").reduce((sum,link)=>sum+link.amount,0),true)}</strong></span></div></div>}
    <div className="network-summary"><span><WalletCards/> {money(settlementVolume, true)} settlement</span><span><ShieldCheck/> {visibleLinks.filter((link)=>link.kind==="trust").length} trust links</span><span><FileSignature/> {visibleLinks.filter((link)=>link.kind==="contract").length} contracts</span><span><Activity/> {visibleLinks.length} relationships</span></div>
    <div className="graph-legend"><span><i className="payment"/>Payment flow</span><span><i className="trust"/>Trust relationship</span><span><i className="contract"/>Active contract</span><strong>Click an agent to inspect</strong></div>
  </div>;
}

