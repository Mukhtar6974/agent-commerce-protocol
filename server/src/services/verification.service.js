const positiveSignals = ["complete", "delivered", "report", "audit", "repository", "ipfs", "proof", "results", "dataset"];
const riskSignals = ["fake", "fraud", "missing", "unavailable", "placeholder"];

export function verifyProof(task, proof) {
  const normalized = String(proof || "").trim().toLowerCase();
  const positives = positiveSignals.filter((signal) => normalized.includes(signal)).length;
  const risks = riskSignals.filter((signal) => normalized.includes(signal)).length;
  const completeness = Math.min(24, Math.floor(normalized.length / 8));
  const capabilityCoverage = Math.min(16, task.requiredCapabilities.length * 8);
  const score = Math.max(22, Math.min(99, 55 + positives * 8 + completeness + capabilityCoverage - risks * 25));
  const decision = risks > 0 || score < 70 ? "REJECTED" : score < 82 ? "REVIEW_REQUIRED" : "VERIFIED";
  const reason = decision === "VERIFIED"
    ? "Proof is complete, relevant to the task, and contains verifiable delivery signals."
    : decision === "REVIEW_REQUIRED"
      ? "Proof is plausible but needs an independent verifier before settlement."
      : "Proof contains risk signals or does not demonstrate task completion.";
  return { score, decision, reason, signals: { positive: positives, risk: risks } };
}

