import { useMemo, useRef, useState } from "react";
import { buildAutonomousCommerceModel, commerceIntelligenceAdapter, createFullAutonomousDemo } from "../services/intelligentCommerce";

const emptyDeltas = {
  tasks: 0,
  totalVolume: 0,
  releasedVolume: 0,
  lockedVolume: 0,
  activeEscrows: 0,
  averageReputation: 0,
  completionRate: 0,
  treasuryDelta: 0,
  totalSettlements: 0,
  activeNegotiations: 0,
};

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

const addDeltas = (current, next = {}) => Object.fromEntries(
  Object.keys(emptyDeltas).map((key) => [key, Number(((current[key] || 0) + (next[key] || 0)).toFixed(2))]),
);

export function useAutonomousStoryMode(agents, tasks, stats) {
  const model = useMemo(() => buildAutonomousCommerceModel({ agents, tasks, stats: stats || {} }), [agents, tasks, stats]);
  const [state, setState] = useState({ running: false, completed: 0, timeline: [], activity: [], statsDelta: emptyDeltas });
  const tokenRef = useRef(0);

  const run = async () => {
    const token = ++tokenRef.current;
    const events = createFullAutonomousDemo(model);
    setState({ running: true, completed: 0, timeline: [], activity: [], statsDelta: emptyDeltas });

    for (const [index, event] of events.entries()) {
      if (tokenRef.current !== token) return;
      const createdAt = new Date().toISOString();
      const eventWithTime = { ...event, createdAt, status: index === events.length - 1 ? "SETTLED" : "LIVE", adapter: commerceIntelligenceAdapter };
      setState((current) => ({
        ...current,
        completed: index + 1,
        timeline: [eventWithTime, ...current.timeline].slice(0, 10),
        activity: [{ ...eventWithTime, id: `story_${event.id}_${Date.now()}` }, ...current.activity].slice(0, 12),
        statsDelta: addDeltas(current.statsDelta, event.deltas),
      }));
      await wait(index === 2 ? 760 : 560);
    }

    if (tokenRef.current === token) setState((current) => ({ ...current, running: false }));
  };

  return {
    ...state,
    model,
    adapter: commerceIntelligenceAdapter,
    total: 10,
    progress: state.completed / 10 * 100,
    run,
  };
}
