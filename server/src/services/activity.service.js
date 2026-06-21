import { randomUUID } from "node:crypto";

export function createActivity(state, event) {
  const activity = {
    id: `evt_${randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    ...event,
  };
  state.activity.unshift(activity);
  state.activity = state.activity.slice(0, 100);
  return activity;
}

