const eventSequence = ["TASK_ACCEPTED", "ESCROW_LOCKED", "TASK_VERIFIED", "PAYMENT_RELEASED", "REPUTATION_UPDATED"];
const eventCopy = {
  TASK_ACCEPTED: ["Task accepted", "Provider agent committed to autonomous work"],
  ESCROW_LOCKED: ["Escrow funded", "USDC secured in programmable escrow"],
  TASK_VERIFIED: ["Verification passed", "Completion proof cleared settlement policy"],
  PAYMENT_RELEASED: ["Payment settled", "USDC released to the provider treasury"],
  REPUTATION_UPDATED: ["Reputation updated", "Verified performance added to the trust graph"],
};

export function createDemoTransactions(agents, count = 50) {
  let seed = 8183;
  const random = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  return Array.from({ length: count }, (_, index) => {
    const from = agents[index % agents.length];
    const to = agents[(index + 1 + Math.floor(random() * Math.max(1, agents.length - 1))) % agents.length];
    const amount = Math.round((180 + random() * 2820) * 100) / 100;
    const type = eventSequence[index % eventSequence.length];
    const [title, detail] = eventCopy[type];
    return {
      id: `demo_tx_${index + 1}`,
      sequence: index + 1,
      from: from.id,
      to: to.id,
      fromName: from.name,
      toName: to.name,
      amount,
      type,
      title,
      detail: `${detail} · ${from.name} → ${to.name}`,
      kind: type === "REPUTATION_UPDATED" ? "trust" : type === "TASK_ACCEPTED" ? "contract" : "payment",
    };
  });
}

