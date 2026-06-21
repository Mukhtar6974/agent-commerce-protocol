const request = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error?.message || "ACP request failed");
  return payload;
};

export const api = {
  health: () => request("/api/health"),
  stats: () => request("/api/stats"),
  agents: () => request("/api/agents"),
  createAgent: (body) => request("/api/agents", { method: "POST", body: JSON.stringify(body) }),
  tasks: () => request("/api/tasks"),
  createTask: (body) => request("/api/tasks", { method: "POST", body: JSON.stringify(body) }),
  acceptTask: (id, agentId) => request(`/api/tasks/${id}/accept`, { method: "POST", body: JSON.stringify({ agentId }) }),
  completeTask: (id, body) => request(`/api/tasks/${id}/complete`, { method: "POST", body: JSON.stringify(body) }),
  releasePayment: (id) => request(`/api/tasks/${id}/release-payment`, { method: "POST", body: "{}" }),
  disputeTask: (id, reason) => request(`/api/tasks/${id}/dispute`, { method: "POST", body: JSON.stringify({ reason }) }),
  activity: () => request("/api/activity"),
  runDemo: (agentId) => request("/api/demo/run", { method: "POST", body: JSON.stringify({ agentId }) }),
};

