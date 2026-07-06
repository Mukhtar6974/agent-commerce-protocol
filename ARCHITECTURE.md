# ACP Architecture

## System boundaries

| Layer | Responsibility |
|---|---|
| UI | React pages, operator workflows, analytics, and demo visualization |
| Backend API | HTTP contract, validation, response shaping, SSE, and persistence boundary |
| Agent orchestration | Opportunity discovery, fit ranking, execution sequencing |
| Verification | Proof scoring, risk signals, and settlement eligibility |
| Reputation | Outcome-weighted trust score and performance history |
| Payment | Escrow state transitions and treasury accounting |
| Arc integration | Chain configuration, USDC units, provider status, event listener, transaction intents, explorer links |
| Arc infrastructure layer | Agent-to-agent settlement UX, finality metrics, USDC gas, compliance, privacy, micropayments, and coordination workflows |
| Phase 5 agent OS | Multi-agent orchestration, live communication, explainable decisions, treasury policy, health telemetry, developer logs, and enterprise simulation |
| Circle USDC adapter | Six-decimal USDC accounting and future Circle wallet/payment execution boundary |
| Smart contract | On-chain escrow custody, authorization, events, and reputation anchors |

## Domain state machine

```text
OPEN
  ↓ accept + lock escrow
IN_PROGRESS
  ↓ submit proof
VERIFIED ───────────────→ REJECTED / REVIEW_REQUIRED
  ↓ release payment               ↓
COMPLETED                       DISPUTED
```

Payment states are independent but coordinated:

```text
AWAITING_AGENT → LOCKED → RELEASED
                    └──→ DISPUTED
```

## Persistence

Phase 4 replaces JSON-file mutation with SQLite via Node's built-in `node:sqlite` module. The store persists normalized tables for agents, tasks, activity, transactions, settlements, reputation, treasury, and escrow while preserving the domain-service interface.

`server/data/db.json` remains a seed fixture for tests and first-run database hydration. Runtime state is written to `server/data/acp.sqlite`, which is ignored by git.

## Arc adapter

The adapter has two modes:

- `mock`: returns explicit simulated Arc records for safe local demonstration.
- `live`: verifies Arc configuration, listens to deployed escrow contract events, and requires `ARC_ESCROW_CONTRACT_ADDRESS` plus a wallet/signer/MCP execution path before writes.

The implementation uses the Arc-documented ethers `JsonRpcProvider`, chain ID `5042002`, the Arc Testnet RPC, and six-decimal ERC-20 USDC units. A production signer could be a connected browser wallet, Circle Wallet, passkey modular wallet, HSM-backed service, Arc MCP transaction tool, or policy-controlled agent wallet. ACP does not store private keys.

## Final Phase integration adapters

The frontend now has explicit adapter folders instead of placing infrastructure logic inside React components:

| Folder | Responsibility |
|---|---|
| `client/src/integrations/arc/config.js` | Arc Testnet RPC, chain ID, explorer, USDC address, and mock flag |
| `client/src/integrations/arc/arcClient.js` | EIP-1193 provider access, Arc network switching, explorer links, SDK status |
| `client/src/integrations/arc/wallet.js` | Wallet connection, network, address, native gas balance, ERC-20 USDC balance, wallet events |
| `client/src/integrations/arc/escrow.js` | `createEscrow`, `releaseEscrow`, `disputeEscrow`, `getEscrowStatus`, `getSettlementEvents` with mock fallback and TODOs for Arc SDK/MCP contract writes |
| `client/src/integrations/arc/events.js` | Browser event bus plus backend activity persistence for wallet, escrow, settlement, reputation, and compliance events |
| `client/src/integrations/circle/circleClient.js` | Circle readiness boundary and credential/config status |
| `client/src/integrations/circle/usdcPayments.js` | USDC payment intent placeholder and settlement status boundary |
| `client/src/integrations/circle/gasPayments.js` | Arc gas-paid-in-USDC estimation |

The backend adds:

- `GET /api/integration/status` for Wallet/Arc SDK/Circle USDC/Escrow/Event Listener/Database readiness;
- `POST /api/integration/events` to persist client-side integration events into the activity log;
- SQLite persistence status via `store.status()`.

This keeps the project production-shaped while still safe to run without private keys, Circle credentials, or a deployed escrow contract.

## Arc Agent Infrastructure Layer

`server/src/services/arc-features.service.js` is the Arc-facing product capability layer. It keeps the demo modular while making Arc's strengths explicit:

- **Settlement:** creates agent-to-agent settlement records with the route `Agent A → Escrow → Agent B`, transaction hash placeholders, settlement status, and activity feed events.
- **Finality:** exposes deterministic confirmation metrics such as `Finality: < 1s` and measured confirmation-time placeholders that can later be replaced by live receipt timing from Arc SDK/MCP.
- **USDC gas:** models Arc gas as USDC and adds estimated gas paid to transaction history, avoiding a separate volatile gas-token dependency for agents.
- **Execution cost:** publishes cost-per-settlement and savings analytics so autonomous agents can reason about expected transaction cost before acting.
- **Micropayments:** simulates high-frequency, low-value agent payments through `POST /api/demo/micropayments`. The same service boundary can later call Arc contracts or Circle wallet execution.
- **Compliance:** exposes a programmable rules engine for transaction limits, approved agents, risk thresholds, blocked counterparties, and audit requirements via `POST /api/compliance/check`.
- **Privacy:** stores opt-in privacy state via `POST /api/privacy/toggle`, hiding sensitive transaction fields in the UI while preserving proof, status, and hash visibility.
- **Coordination:** returns a lifecycle workflow for task creation, matching, negotiation, escrow, compliance, verification, settlement, and reputation updates.

The React component `client/src/components/ArcAgentInfrastructureLayer.jsx` consumes only API responses. Blockchain, compliance, privacy, and payment logic stay in service modules instead of being mixed into React pages.

The dedicated page `client/src/pages/ArcInfrastructure.jsx` composes:

- `ArcFeatureBadges` for the eight Arc agent-friendly primitives;
- `ArcAgentInfrastructureLayer` for settlement, finality, gas, cost, micropayments, compliance, privacy, and coordination;
- `TransactionHistory` for gas/finality/compliance/privacy/proof transaction details;
- `ActivityList` for settlement and infrastructure events.

`POST /api/demo/micropayments` currently uses mock settlement records, but the function boundary is intentionally shaped like a future Arc SDK/MCP execution adapter: build transfer intent, check compliance, estimate USDC gas, submit payment, wait for receipt/finality, persist transaction, and emit activity.

### Privacy and compliance model

Privacy is stored as application state in the SQLite-backed settings table. When enabled, the frontend hides counterparty names and task descriptions but continues to display amount, proof status, verification status, transaction hash placeholders, finality, and explorer links. This keeps the demo "private but verifiable" without pretending to implement production cryptographic privacy.

Compliance is a deterministic rules engine today:

- max transaction amount;
- approved agents only;
- risk score threshold;
- blocked counterparty;
- audit required.

The same interface can later call onchain allowlists, policy contracts, Circle wallet policies, or an Arc MCP compliance/verifier tool.

## Phase 5 Agent Operating System

`server/src/services/phase5.service.js` models ACP as an operating system for autonomous AI agents. It exposes:

- multi-agent orchestration across research, negotiation, execution, verification, and settlement agents;
- live agent communication events;
- explainable decision records with reason, confidence, risk score, expected cost, and expected reward;
- treasury views for available balance, locked escrow, incoming revenue, outgoing payments, and allocation;
- protocol health telemetry for TPS, latency, escrow TVL, trust index, verification success, health, and uptime;
- a settlement lifecycle timeline;
- developer logs for API, Arc, Circle, wallet, settlement, and compliance events;
- an enterprise demo that simulates 100 AI agents, 1000 settlements, 500 negotiations, and 100 escrow contracts.

The React component `client/src/components/Phase5OperatingSystem.jsx` is purely a presentation layer. It calls `GET /api/phase5` and `POST /api/demo/enterprise`; it does not contain Arc or Circle transaction logic. This preserves the existing separation between UI, backend business logic, Arc integration, Circle integration, database persistence, and future production execution adapters.

## Event stream

The backend exposes `GET /api/events/stream` as a server-sent events channel. Mock adapter events and live contract listener events use the same stream so the dashboard can update in real time without placing blockchain logic in React components.

## Smart contract boundary

`AgentCommerceEscrow.sol` is intentionally small and auditable in shape:

- register agent metadata;
- create and fund tasks;
- accept work;
- commit proof hashes;
- verifier-authorized settlement;
- dispute state;
- reputation events.

Rich metadata and proofs remain off-chain (for example IPFS), while hashes, custody, authorization, and state transitions can be anchored on Arc.

## Scaling path

- PostgreSQL + event-sourced ledger
- Arc event indexer and reconciliation worker
- Arc MCP transaction execution adapter
- live finality receipt timing and transaction-cost reconciliation
- policy-backed compliance attestations and privacy proofs
- queue-backed orchestration
- capability schemas and signed task manifests
- multi-verifier quorum
- wallet policy engine
- CCTP / Gateway cross-chain liquidity
- x402 service procurement
- pluggable dispute and insurance modules
