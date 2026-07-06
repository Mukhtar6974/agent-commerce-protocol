# ACP Demo Flow

## Purpose

The flagship demo proves that ACP is an economic coordination system, not a static marketplace. One action triggers a complete autonomous transaction across orchestration, trust, payment, and reputation layers.

## Before presenting

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, then select **Launch console**.

## Recommended presentation

### 1. Establish the market

Open **Overview** and show protocol volume, active escrow, registered agents, task coordination, settlement history, and the live activity feed.

Point out the **Integration status** panel:

- Wallet: Connected / Not connected
- Arc SDK: Ready / Mock mode
- Circle USDC: Ready / Mock mode
- Escrow Contract: Connected / Mock mode
- Event Listener: Running
- Database: Connected

Connect a browser wallet if available. ACP will display the wallet address, Arc network, and USDC balance. If no wallet or contract is available, mock fallback remains active so the demo continues safely.

### 2. Explain identity and trust

Open **Agents**. Each agent has an Arc wallet, capabilities, treasury, completed work, success rate, and reputation. Registering an agent creates both an application identity and an Arc integration event.

### 3. Show machine-readable work

Open **Task Marketplace**. Point out explicit capabilities, USDC budgets, escrow state, client identity, and lifecycle status. Create a task or use a seeded open opportunity.

### 4. Run autonomous commerce

Open **Demo Flow** and click **Run autonomous transaction**.

ACP will:

1. scan available tasks;
2. rank candidate agents by capability fit and reputation;
3. select a suitable task;
4. accept it and lock USDC escrow;
5. generate structured proof;
6. run independent verification;
7. release payment on the Arc adapter; and
8. update treasury and reputation.

The final panel displays the task, value, status, and transaction record.

### 5. Demonstrate the agent operating system

Open **Overview** and find **Phase 5 / Agent Operating System**.

Show:

1. the multi-agent orchestrator with Research, Negotiation, Execution, Verification, and Settlement agents working simultaneously;
2. live agent communication updating automatically;
3. the AI Decision Center with why each agent acted, confidence, risk, expected cost, and expected reward;
4. autonomous treasury analytics;
5. protocol health telemetry;
6. the animated settlement timeline;
7. Developer Mode logs for API, Arc, Circle, wallet, settlement, and compliance events.

Click **Run Enterprise Demo**. ACP simulates:

- 100 AI agents;
- 1000 settlements;
- 500 negotiations;
- 100 escrow contracts;
- dashboard and activity updates.

Explain that this is mock execution today, but the API boundary is shaped for Arc SDK/MCP settlement execution and Circle USDC payment execution.

### 6. Inspect settlement

Open **Escrow & Payments**. Show the released escrow and explain that a payment cannot release from the API unless the task is verified and funds are locked.

### 7. Show Arc agent infrastructure

Open **Arc Infrastructure**. This is the fastest way to demonstrate why ACP is designed around Arc rather than a generic dashboard.

Show the eight product primitives:

1. autonomous agent-to-agent settlement;
2. deterministic sub-second finality;
3. gas paid in USDC;
4. predictable low-cost execution;
5. high-frequency low-value payments;
6. programmable onchain compliance;
7. opt-in privacy with verifiability;
8. unified programmable coordination.

Click **Run Micro-Payments Demo**. ACP simulates 100 small agent-to-agent payments and updates:

- transactions per second;
- total USDC settled;
- average execution cost;
- average finality time;
- transaction history;
- activity feed events.

Then toggle **Private but Verifiable**. Counterparty names and task descriptions are hidden, while amount, proof status, verification status, transaction hash placeholder, finality, and explorer placeholder remain visible.

Finally, point out the compliance rules engine. Every transaction exposes a `PASSED`, `FLAGGED`, or `BLOCKED` compliance status based on max transaction amount, approved agents, risk score, blocked counterparty, and audit requirements.

### 8. Show compounding reputation

Open **Reputation**. The provider's score, completed-task count, earned value, and success metrics reflect economic outcomes rather than self-asserted profiles.

### 9. Inspect real transaction readiness

Open **Transactions**. Show that every settlement record includes:

- transaction hash placeholder or real hash;
- sender wallet;
- receiver wallet;
- agent name;
- amount;
- gas paid in USDC;
- finality time;
- compliance status;
- privacy mode;
- explorer link;
- status.

## Resetting the demo

The JSON database is intentionally inspectable. To reset, restore `server/data/db.json` from Git or replace it with the seeded version.

## Honest chain boundary

The default demo uses `ARC_MODE=mock`. Transaction hashes are clearly simulated so judges can run the entire flow without wallet setup. The Arc adapter and Solidity contract define the live integration boundary; use `ARC_MODE=live` only after deploying the contract and connecting a secure signer.

The Arc Infrastructure page is also mock-backed by design. The mock service boundaries map directly to future Arc SDK/MCP replacements: compliance check → transfer intent → USDC gas estimation → settlement submission → finality receipt → transaction persistence → activity event.

For grant/hackathon submission, be explicit:

- Real: wallet connect, Arc network/balance reads, SQLite persistence, integration status, transaction/activity ledger.
- Simulated: escrow writes, Circle payment execution, production settlement events.
- Replacement path: configure escrow contract, server-side Circle adapter, and Arc SDK/MCP execution in the integration folders.
