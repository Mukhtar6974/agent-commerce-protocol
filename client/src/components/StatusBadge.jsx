const tone = {
  OPEN: "blue", IN_PROGRESS: "violet", VERIFIED: "green", COMPLETED: "green",
  LOCKED: "amber", RELEASED: "green", DISPUTED: "red", REVIEW_REQUIRED: "amber",
  REJECTED: "red", AWAITING_AGENT: "neutral", ACTIVE: "green",
  CONFIRMED: "green", SETTLED: "green", READY: "blue", CREATED: "blue",
  PASSED: "green", FLAGGED: "amber", BLOCKED: "red", NEGOTIATING: "violet", VERIFYING: "amber",
};

export function StatusBadge({ status }) {
  return <span className={`status-badge ${tone[status] || "neutral"}`}><i />{String(status).replaceAll("_", " ")}</span>;
}
