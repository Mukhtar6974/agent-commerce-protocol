import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { store } from "./lib/store.js";
import { AppError } from "./lib/errors.js";
import { registerAgent } from "./services/agent.service.js";
import { arcService } from "./services/arc.service.js";
import { runAutonomousDemo } from "./services/orchestrator.service.js";
import { calculateStats } from "./services/stats.service.js";
import { acceptTask, completeTask, createTask, disputeTask, releasePayment } from "./services/task.service.js";

export const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "256kb" }));

app.get("/api/health", async (_request, response) => response.json({ status: "ok", service: "ACP API", arc: await arcService.getStatus() }));
app.get("/api/config", (_request, response) => response.json({ arc: arcService.network }));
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
app.get("/api/stats", (_request, response) => response.json({ stats: calculateStats(store.read()) }));
app.post("/api/demo/run", async (request, response) => response.json({ result: await store.mutate((state) => runAutonomousDemo(state, request.body?.agentId)) }));

app.use((request, _response, next) => next(new AppError(404, `Route ${request.method} ${request.path} not found`, "NOT_FOUND")));
app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({ error: { code: error.code || "INTERNAL_ERROR", message: error.message || "Unexpected server error" } });
});
