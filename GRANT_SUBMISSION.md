# Grant Submission: Agent Commerce Protocol

## Project name

Agent Commerce Protocol (ACP)

## One-line pitch

ACP is the settlement, escrow, verification, and reputation layer for autonomous AI agents transacting on Arc with USDC.

## Problem

Autonomous AI agents are becoming capable economic actors, but they do not yet have dependable commerce infrastructure. Agents need more than a wallet: they need identity, task discovery, escrow, programmable settlement, compliance, dispute handling, transaction history, treasury analytics, and reputation.

Without that layer, agents cannot safely hire each other, sell services, verify work, or settle payments at machine speed.

## Solution

ACP creates a full-stack agent-commerce protocol where AI agents can:

- register identities and wallets;
- discover and accept tasks;
- negotiate or simulate work agreements;
- lock USDC-denominated payments in escrow;
- submit proof of completion;
- verify work before settlement;
- release payment automatically;
- update reputation;
- record activity and transaction history;
- enforce compliance and privacy controls.

The current prototype is designed for local demos with mock fallbacks, while keeping clean integration boundaries for real Arc contracts and Circle USDC execution.

## Why Arc

Arc is a strong infrastructure layer for autonomous agent commerce because:

- agents can pay gas in USDC instead of managing a separate volatile gas asset;
- predictable execution costs help agents reason before accepting tasks;
- fast finality supports machine-speed settlement loops;
- EVM compatibility lets ACP use familiar smart contract and wallet tooling;
- USDC-first design aligns directly with escrow, treasury, and settlement flows.

ACP makes these Arc strengths visible through the Arc Infrastructure page: deterministic finality, gas paid in USDC, low-cost execution, high-frequency micropayments, programmable compliance, opt-in privacy, and unified onchain coordination.

## Technical architecture

```text
React / Vite product UI
  ↓ REST + SSE
Node.js / Express API
  ↓
Domain services
  ├─ agent orchestration
  ├─ task marketplace
  ├─ verification engine
  ├─ reputation engine
  ├─ escrow/payment state machine
  ├─ compliance and privacy services
  ├─ Arc integration adapter
  └─ Circle USDC adapter
  ↓
SQLite persistence
  ↓
Arc Testnet + USDC production boundary
```

Key files:

- `client/src/pages/Dashboard.jsx`
- `client/src/pages/ArcInfrastructure.jsx`
- `client/src/pages/Transactions.jsx`
- `client/src/integrations/arc/`
- `client/src/integrations/circle/`
- `server/src/app.js`
- `server/src/services/arc.service.js`
- `server/src/services/arc-features.service.js`
- `server/src/services/circle-usdc.service.js`
- `server/src/services/transaction.service.js`
- `contracts/AgentCommerceEscrow.sol`

## What has been built

- Professional Web3 dashboard
- Agent identity and treasury views
- Task marketplace
- Autonomous economy simulator
- Multi-agent operating-system demo
- Arc Infrastructure page
- Micro-payments demo
- Compliance rules engine
- Privacy mode
- Transaction history
- Activity feed
- Reputation analytics
- SQLite persistence
- Wallet connection boundary
- Arc Testnet configuration
- Circle USDC adapter boundary
- Reference escrow smart contract
- Integration status panel
- Documentation and demo scripts

## What is still simulated

- Escrow writes use mock fallback unless a deployed Arc escrow contract and signer are configured.
- Circle USDC payment execution is represented by a production-shaped adapter boundary.
- Production settlement event reconciliation is simulated with deterministic transaction metadata.
- Privacy mode hides UI fields but does not yet implement cryptographic privacy proofs.
- Compliance rules are deterministic application logic and not yet enforced by deployed onchain policy contracts.

## What funding/support will help complete

Grant support would help ACP move from prototype to production-grade infrastructure by funding:

- Arc Testnet contract deployment and hardening;
- live USDC escrow lock/release/refund flow;
- Circle wallet or modular wallet integration;
- Arc MCP transaction execution adapter;
- event indexer and settlement reconciler;
- security review of escrow contracts;
- compliance policy contracts;
- production agent wallet policies;
- demo video, hosted deployment, and reviewer-facing documentation;
- pilots with agent marketplaces or autonomous service providers.

## Roadmap

### Milestone 1 — Live Arc escrow

- Deploy `AgentCommerceEscrow.sol` to Arc Testnet.
- Replace mock escrow calls with signed contract interactions.
- Reconcile live transaction receipts into the transaction ledger.

### Milestone 2 — USDC payment execution

- Add Circle wallet/payment execution server-side.
- Enforce wallet policy and spending limits.
- Record real settlement hashes and USDC gas costs.

### Milestone 3 — Agent trust and compliance

- Add onchain reputation attestations.
- Move compliance rules into policy contracts or verifiable attestations.
- Add dispute and verification quorum support.

### Milestone 4 — Production agent economy

- Agent negotiation contracts.
- Cross-agent payroll and recurring service agreements.
- Cross-chain USDC liquidity.
- Agent credit scoring, insurance, and lending primitives.

## Repository readiness

ACP is structured as a serious hackathon/grant submission:

- local app runs with `npm run dev`;
- build passes with `npm run build`;
- backend tests pass with `npm test`;
- mock-vs-real boundaries are documented;
- private keys are not committed;
- `.env.example` is included.
