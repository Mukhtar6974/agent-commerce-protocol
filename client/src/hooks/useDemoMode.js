import { useRef, useState } from "react";
import { createDemoTransactions } from "../services/demoMode";

const initialState = {
  running: false, completed: 0, total: 50, settlementVolume: 0, treasuryGrowth: 0,
  escrowGrowth: 0, reputationBoost: 0, activity: [], links: [], reputationByAgent: {},
};

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export function useDemoMode(agents) {
  const [state, setState] = useState(initialState);
  const runToken = useRef(0);

  const run = async () => {
    const token = ++runToken.current;
    const transactions = createDemoTransactions(agents, 50);
    setState({ ...initialState, running: true });
    for (const transaction of transactions) {
      if (runToken.current !== token) return;
      setState((current) => ({
        ...current,
        completed: transaction.sequence,
        settlementVolume: current.settlementVolume + transaction.amount,
        treasuryGrowth: current.treasuryGrowth + transaction.amount * .88,
        escrowGrowth: current.escrowGrowth + transaction.amount,
        reputationBoost: current.reputationBoost + .04,
        reputationByAgent: { ...current.reputationByAgent, [transaction.to]: (current.reputationByAgent[transaction.to] || 0) + .2 },
        links: [transaction, ...current.links].slice(0, 24),
        activity: [{ ...transaction, createdAt: new Date().toISOString() }, ...current.activity].slice(0, 10),
      }));
      await wait(72);
    }
    if (runToken.current === token) setState((current) => ({ ...current, running: false }));
  };

  return { ...state, progress: state.completed / state.total * 100, run };
}

