import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createTask, acceptTask, completeTask, releasePayment } from "../src/services/task.service.js";
import { verifyProof } from "../src/services/verification.service.js";
import { calculateStats } from "../src/services/stats.service.js";
import { runAutonomousDemo } from "../src/services/orchestrator.service.js";

const seed = () => JSON.parse(fs.readFileSync(new URL("../data/db.json", import.meta.url), "utf8"));

test("verification approves complete evidence and rejects risk signals", () => {
  const task = seed().tasks[2];
  assert.equal(verifyProof(task, "Completed report with results, delivery proof, dataset, and repository").decision, "VERIFIED");
  assert.equal(verifyProof(task, "fake placeholder unavailable").decision, "REJECTED");
});

test("task creation produces open escrow agreement", () => {
  const state = seed();
  const task = createTask(state, { title: "New market analysis", budget: 400, clientAgentId: "agt_orbit", category: "research", requiredCapabilities: ["research"] });
  assert.equal(task.status, "OPEN");
  assert.equal(task.escrow.status, "AWAITING_AGENT");
});

test("verified lifecycle locks and releases payment", async () => {
  const state = seed();
  const task = state.tasks.find((item) => item.id === "tsk_1004");
  await acceptTask(state, task.id, { agentId: "agt_vector" });
  assert.equal(task.escrow.status, "LOCKED");
  completeTask(state, task.id, { agentId: "agt_vector", proof: "Completed repository, API results, delivered dashboard, and proof package." });
  assert.equal(task.status, "VERIFIED");
  const before = state.agents.find((agent) => agent.id === "agt_vector").treasury;
  await releasePayment(state, task.id);
  assert.equal(task.status, "COMPLETED");
  assert.equal(task.escrow.status, "RELEASED");
  assert.equal(state.agents.find((agent) => agent.id === "agt_vector").treasury, before + task.budget);
});

test("stats reconcile escrow buckets", () => {
  const state = seed();
  const stats = calculateStats(state);
  assert.equal(stats.releasedVolume, 1250);
  assert.equal(stats.lockedVolume, 2100);
  assert.equal(stats.totalVolume, 3350);
});

test("autonomous economy simulation settles work and publishes every economic event", async () => {
  const state = seed();
  const result = await runAutonomousDemo(state);
  assert.equal(result.task.status, "COMPLETED");
  assert.equal(result.task.escrow.status, "RELEASED");
  const eventTypes = new Set(state.activity.filter((event) => event.taskId === result.task.id).map((event) => event.type));
  for (const type of ["TASK_DISCOVERED", "TASK_ACCEPTED", "ESCROW_CREATED", "ESCROW_LOCKED", "TASK_VERIFIED", "PAYMENT_RELEASED", "REPUTATION_UPDATED"]) {
    assert(eventTypes.has(type), `missing ${type} activity`);
  }
});
