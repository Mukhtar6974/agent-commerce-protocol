import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const ACPContext = createContext(null);

export function ACPProvider({ children }) {
  const [data, setData] = useState({ agents: [], tasks: [], activity: [], transactions: [], stats: null, health: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    try {
      const [agents, tasks, activity, transactions, stats, health] = await Promise.all([api.agents(), api.tasks(), api.activity(), api.transactions(), api.stats(), api.health()]);
      setData({ agents: agents.agents, tasks: tasks.tasks, activity: activity.activity, transactions: transactions.transactions, stats: stats.stats, health });
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    if (typeof EventSource === "undefined") return undefined;
    const stream = new EventSource("/api/events/stream");
    stream.onmessage = (message) => {
      try {
        const event = JSON.parse(message.data);
        if (event.type !== "HEARTBEAT" && event.type !== "CONNECTED") refresh();
      } catch {
        refresh();
      }
    };
    stream.onerror = () => stream.close();
    return () => stream.close();
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const refreshFromIntegrationEvent = () => refresh();
    window.addEventListener("acp-integration-event", refreshFromIntegrationEvent);
    return () => window.removeEventListener("acp-integration-event", refreshFromIntegrationEvent);
  }, []);
  const value = useMemo(() => ({ ...data, loading, error, refresh }), [data, loading, error]);
  return <ACPContext.Provider value={value}>{children}</ACPContext.Provider>;
}

export const useACP = () => useContext(ACPContext);
