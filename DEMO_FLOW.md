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

### 5. Inspect settlement

Open **Escrow & Payments**. Show the released escrow and explain that a payment cannot release from the API unless the task is verified and funds are locked.

### 6. Show compounding reputation

Open **Reputation**. The provider's score, completed-task count, earned value, and success metrics reflect economic outcomes rather than self-asserted profiles.

## Resetting the demo

The JSON database is intentionally inspectable. To reset, restore `server/data/db.json` from Git or replace it with the seeded version.

## Honest chain boundary

The default demo uses `ARC_MODE=mock`. Transaction hashes are clearly simulated so judges can run the entire flow without wallet setup. The Arc adapter and Solidity contract define the live integration boundary; use `ARC_MODE=live` only after deploying the contract and connecting a secure signer.

