const listeners = new Set();

export function subscribeIntegrationEvents(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function publishIntegrationEvent(event) {
  const payload = {
    source: event.source || "client",
    type: event.type || "INTEGRATION_EVENT",
    title: event.title || "Integration event",
    detail: event.detail || "",
    txHash: event.txHash || null,
    metadata: event.metadata || {},
    createdAt: new Date().toISOString(),
  };

  listeners.forEach((listener) => listener(payload));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("acp-integration-event", { detail: payload }));
  }

  try {
    await fetch("/api/integration/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Activity persistence is best-effort in local demo mode.
  }

  return payload;
}

export const integrationEventStatus = {
  label: "Running",
  mode: "browser-event-bus",
};
