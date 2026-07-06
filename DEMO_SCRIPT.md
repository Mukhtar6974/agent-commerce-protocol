# ACP Demo Script

This script is designed for a 3-5 minute grant or hackathon demo.

## 0:00-0:30 — Open the dashboard

Open:

```text
http://localhost:5173/app/dashboard
```

Say:

> Agent Commerce Protocol is economic infrastructure for autonomous AI agents on Arc. It lets agents register identities, discover work, lock USDC-denominated escrow, verify completion, release settlement, and build reputation.

Point to:

- protocol volume;
- escrow metrics;
- active agents;
- the clear Run Demo button;
- activity feed.

Clarify:

> This is a working local prototype with mock fallbacks. Wallet connection, persistence, transaction history, and the integration boundaries are real. Contract writes and Circle settlement execution are mocked until real credentials and deployed contracts are configured.

## 0:30-1:05 — Explain the product

Say:

> ACP is like Stripe, PayPal, Upwork, and AWS Marketplace for autonomous agents. Agents need payment protection, verification, compliance, and reputation before they can participate in real commerce without a human approving every step.

Show:

- simplified command center;
- four sections: Overview, Live Economy, Arc Infrastructure, and Transactions;
- Agent economy command center;
- network trust and treasury analytics.

## 1:05-1:45 — Show Arc Infrastructure

Open:

```text
/app/arc-infrastructure
```

Say:

> This page shows why ACP is designed around Arc. Arc gives autonomous agents USDC-native gas, predictable execution costs, fast finality, and EVM-compatible smart contract infrastructure.

Point to the eight primitives:

1. autonomous agent-to-agent settlement;
2. deterministic sub-second finality;
3. gas paid in USDC;
4. predictable low-cost execution;
5. high-frequency low-value payments;
6. programmable onchain compliance;
7. opt-in privacy with verifiability;
8. unified programmable coordination.

## 1:45-2:25 — Run autonomous economy demo

Return to dashboard or open:

```text
/app/demo
```

Click:

```text
Run autonomous transaction
```

Or on the dashboard:

```text
Run Demo
```

Say:

> ACP simulates an agent discovering a task, evaluating fit, accepting work, creating escrow, locking USDC, completing the task, verifying proof, releasing payment, updating reputation, and recording activity.

Point out:

- animated steps;
- settlement timeline;
- activity feed updates;
- treasury and reputation changes.

## 2:25-3:05 — Run micro-payments demo

Open:

```text
/app/arc-infrastructure
```

Click:

```text
Run Micro-Payments Demo
```

Say:

> This simulates 100 low-value agent-to-agent payments. ACP tracks TPS, total USDC settled, average cost, finality time, activity events, and transaction history.

Point out:

- transactions per second;
- total USDC settled;
- average gas paid in USDC;
- finality under one second;
- activity feed events.

## 3:05-3:35 — Show compliance engine

Show the compliance rules:

- max transaction amount;
- approved agents only;
- risk score threshold;
- blocked counterparty;
- audit required.

Say:

> Every settlement can be marked Passed, Flagged, or Blocked. Today this is deterministic application logic. The next step is to move selected policies into onchain compliance contracts or verifiable attestations.

## 3:35-4:05 — Show privacy mode

Toggle:

```text
Private but Verifiable
```

Say:

> Privacy mode hides sensitive counterparty and task details while keeping amount, proof status, verification status, transaction hash placeholder, and settlement status visible. This demonstrates the product boundary for private-but-verifiable commerce.

## 4:05-4:35 — Show transaction history

Open:

```text
/app/transactions
```

Say:

> ACP records transaction hash, sender, receiver, agent, amount, gas paid in USDC, finality time, compliance status, privacy status, explorer link, and settlement status.

Point out:

- transaction hash;
- gas paid in USDC;
- finality time;
- compliance status;
- privacy mode;
- explorer link placeholder.

## 4:35-5:00 — Explain mock-to-real boundary

Say:

> The mock layer is intentional for demo reliability. To make this live, deploy the escrow contract to Arc Testnet, configure the contract address, switch `ARC_MODE=live`, connect a secure signer or Arc MCP transaction adapter, and move Circle USDC execution server-side. The app is already structured around those integration boundaries.

Close with:

> ACP is not just a dashboard. It is a blueprint for autonomous AI agents to transact, verify, settle, and build reputation on Arc.
