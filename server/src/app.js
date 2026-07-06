import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { store } from "./lib/store.js";
import { AppError } from "./lib/errors.js";
import { registerAgent } from "./services/agent.service.js";
import { arcEvents, arcService } from "./services/arc.service.js";
import { checkCompliance, getArcFeatures, runMicropaymentsDemo, togglePrivacy } from "./services/arc-features.service.js";
import { circleUsdcService } from "./services/circle-usdc.service.js";
import { recordIntegrationEvent } from "./services/integration-events.service.js";
import { runAutonomousDemo } from "./services/orchestrator.service.js";
import { getPhase5State, runEnterpriseDemo } from "./services/phase5.service.js";
import { calculateStats } from "./services/stats.service.js";
import { acceptTask, completeTask, createTask, disputeTask, releasePayment } from "./services/task.service.js";

export const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "256kb" }));

app.get("/api/health", async (_request, response) => response.json({ status: "ok", service: "ACP API", arc: await arcService.getStatus() }));
app.get("/api/config", (_request, response) => response.json({ arc: arcService.network }));
app.get("/api/arc/status", async (_request, response) => response.json({ arc: await arcService.getStatus(), listener: arcService.startEventListener() }));
app.post("/api/arc/intent", (request, response) => response.json({ intent: arcService.buildUnsignedIntent(request.body?.action || "ESCROW_LOCK", request.body?.payload || {}) }));
app.get("/api/arc/features", (_request, response) => response.json({ features: getArcFeatures(store.read()) }));
app.get("/api/circle/usdc/status", (_request, response) => response.json({ usdc: circleUsdcService.getStatus() }));
app.get("/api/integration/status", async (_request, response) => {
  const arc = await arcService.getStatus();
  response.json({
    status: {
      wallet: "client-controlled",
      arcSdk: config.arc.mode === "mock" ? "Mock mode" : "Ready",
      circleUsdc: circleUsdcService.getStatus().liveExecution ? "Ready" : "Mock mode",
      escrowContract: config.arc.escrowContractAddress ? "Connected" : "Mock mode",
      eventListener: arc.eventListener || "mock-event-bus",
      database: store.status(),
      arc,
    },
  });
});
app.get("/api/agents", (_request, response) => response.json({ agents: store.read().agents }));
app.post("/api/agents", async (request, response) => {
  const agent = await store.mutate((state) => registerAgent(state, request.body));
  response.status(201).json({ agent });
});
app.get("/api/tasks", (request, response) => {
  const state = store.read();
  const tasks = request.query.status ? state.tasks.filter((task) => task.status === request.query.status) : state.tasks;
  response.json({ tasks });
});
app.post("/api/tasks", async (request, response) => response.status(201).json({ task: await store.mutate((state) => createTask(state, request.body)) }));
app.post("/api/tasks/:id/accept", async (request, response) => {
  const result = await store.mutate((state) => acceptTask(state, request.params.id, request.body));
  response.json(result);
});
app.post("/api/tasks/:id/complete", async (request, response) => response.json({ task: await store.mutate((state) => completeTask(state, request.params.id, request.body)) }));
app.post("/api/tasks/:id/release-payment", async (request, response) => response.json(await store.mutate((state) => releasePayment(state, request.params.id))));
app.post("/api/tasks/:id/dispute", async (request, response) => response.json(await store.mutate((state) => disputeTask(state, request.params.id, request.body))));
app.get("/api/activity", (request, response) => response.json({ activity: store.read().activity.slice(0, Number(request.query.limit || 50)) }));
app.post("/api/integration/events", async (request, response) => {
  const event = await store.mutate((state) => recordIntegrationEvent(state, request.body));
  arcEvents.emit("protocol-event", event);
  response.status(201).json({ event });
});
app.get("/api/transactions", (request, response) => response.json({ transactions: store.read().transactions.slice(0, Number(request.query.limit || 100)) }));
app.get("/api/settlements", (request, response) => response.json({ settlements: store.read().settlements.slice(0, Number(request.query.limit || 100)) }));
app.get("/api/stats", (_request, response) => response.json({ stats: calculateStats(store.read()) }));
app.get("/api/phase5", (_request, response) => response.json({ phase5: getPhase5State(store.read()) }));
app.post("/api/demo/run", async (request, response) => response.json({ result: await store.mutate((state) => runAutonomousDemo(state, request.body?.agentId)) }));
app.post("/api/demo/enterprise", async (_request, response) => response.json({ phase5: await store.mutate((state) => runEnterpriseDemo(state)) }));
app.post("/api/demo/micropayments", async (request, response) => response.json({ result: await store.mutate((state) => runMicropaymentsDemo(state, request.body)) }));
app.post("/api/compliance/check", async (request, response) => {
  const payload = await store.mutate((state) => {
    const result = checkCompliance(state, request.body);
    const event = recordIntegrationEvent(state, {
      type: "COMPLIANCE_CHECKED",
      title: "Compliance checked",
      detail: `${result.status} · risk ${result.riskScore} · ${result.rules.length} rules evaluated.`,
      metadata: result,
    });
    return { result, event };
  });
  arcEvents.emit("protocol-event", payload.event);
  response.json({ result: payload.result });
});
app.post("/api/privacy/toggle", async (request, response) => response.json({ privacy: await store.mutate((state) => togglePrivacy(state, request.body)) }));
app.get("/api/events/stream", (request, response) => {
  response.setHeader("Content-Type", "text/event-stream");
  response.setHeader("Cache-Control", "no-cache");
  response.setHeader("Connection", "keep-alive");
  response.flushHeaders?.();
  const send = (event) => response.write(`data: ${JSON.stringify(event)}\n\n`);
  send({ type: "CONNECTED", createdAt: new Date().toISOString() });
  const interval = setInterval(() => send({ type: "HEARTBEAT", createdAt: new Date().toISOString() }), 25000);
  arcEvents.on("protocol-event", send);
  request.on("close", () => {
    clearInterval(interval);
    arcEvents.off("protocol-event", send);
  });
});

app.use((request, _response, next) => next(new AppError(404, `Route ${request.method} ${request.path} not found`, "NOT_FOUND")));
app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({ error: { code: error.code || "INTERNAL_ERROR", message: error.message || "Unexpected server error" } });
});
