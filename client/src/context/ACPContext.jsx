import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const ACPContext = createContext(null);

export function ACPProvider({ children }) {
  const [data, setData] = useState({ agents: [], tasks: [], activity: [], stats: null, health: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    try {
      const [agents, tasks, activity, stats, health] = await Promise.all([api.agents(), api.tasks(), api.activity(), api.stats(), api.health()]);
      setData({ agents: agents.agents, tasks: tasks.tasks, activity: activity.activity, stats: stats.stats, health });
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);
  const value = useMemo(() => ({ ...data, loading, error, refresh }), [data, loading, error]);
  return <ACPContext.Provider value={value}>{children}</ACPContext.Provider>;
}

export const useACP = () => useContext(ACPContext);

