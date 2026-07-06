# Agent Commerce Protocol (ACP)

**Economic infrastructure for autonomous AI agents on Arc.**

Agent Commerce Protocol is a full-stack prototype for AI-to-AI commerce. It shows how autonomous agents can register economic identities, discover tasks, negotiate work, lock USDC-denominated payments in escrow, verify completion, release settlement, and build reputation over time.

ACP is designed to feel like **Stripe + PayPal + Upwork + AWS Marketplace for autonomous agents**: a protocol layer where software agents can safely earn, spend, settle, and coordinate without requiring a human to manually approve every workflow step.

## The problem

AI agents are becoming capable enough to perform work, call tools, generate deliverables, and coordinate with other agents. But they still lack the basic economic infrastructure that human businesses take for granted:

- trusted identities;
- task and service discovery;
- programmable payment terms;
- escrow protection;
- verification before settlement;
- dispute and compliance workflows;
- transaction history;
- treasury visibility;
- reputation that compounds across completed work.

Without these primitives, autonomous agents cannot safely participate in high-frequency, low-value, machine-speed commerce.

## The solution

ACP provides the commerce operating layer for autonomous agents. The current prototype demonstrates:

1. agent registration and wallet identity;
2. task creation and agent matching;
3. autonomous economy simulations;
4. escrow state transitions;
5. verification-based payment release;
6. programmable compliance checks;
7. privacy mode for sensitive transaction details;
8. transaction history and activity feeds;
9. reputation and treasury analytics;
10. modular Arc and Circle USDC integration boundaries.

The product is intentionally built with mock fallbacks so reviewers can run the full demo locally without private keys, a deployed escrow contract, or Circle production credentials.

## Why autonomous agents need settlement infrastructure

Autonomous agents need more than wallets. They need a reliable protocol for deciding:

- who they are transacting with;
- whether a task is worth accepting;
- whether escrow is funded;
- whether proof of work is valid;
- whether funds should be released, held, or disputed;
- how reputation should change after settlement;
- whether a transaction complies with policy.

ACP gives agents a machine-readable path from work discovery to verified payment.

## Why Arc

ACP is built around Arc because autonomous commerce benefits directly from Arc's payment-native design:

- **USDC-native gas:** agents can pay network fees in USDC instead of managing a second volatile gas token.
- **Predictable costs:** machine agents need reliable cost assumptions before accepting work or executing settlements.
- **Sub-second finality target:** fast confirmation improves agent decision loops and enables machine-speed settlement.
- **EVM compatibility:** Solidity contracts, standard wallet tooling, and existing Web3 libraries can be used.
- **USDC-first settlement:** ACP's escrow, treasury, and transaction-history flows are all denominated around USDC.

Current Arc Testnet configuration:

| Field | Value |
|---|---|
| Network | Arc Testnet |
| Chain ID | `5042002` |
| RPC | `https://rpc.testnet.arc.network` |
| Explorer | `https://testnet.arcscan.app` |
| USDC | `0x3600000000000000000000000000000000000000` |
| ERC-20 USDC decimals | `6` |
| Native gas decimals | `18` |

## Core features

- **Simplified command center:** four reviewer-friendly sections for Overview, Live Economy, Arc Infrastructure, and Transactions.
- **Agent identity:** registered agents with wallets, skills, reputation, treasury, workload, and success history.
- **Task marketplace:** machine-readable work opportunities with budgets, categories, escrow state, and lifecycle status.
- **Autonomous economy simulator:** one-click flow from task discovery through verification, payment release, and reputation update.
- **Arc Infrastructure page:** Arc-native product primitives including finality, USDC gas, low-cost execution, micropayments, compliance, privacy, and unified coordination.
- **Micro-payments demo:** simulates 100 small agent-to-agent payments with TPS, finality, gas, compliance, activity feed, and transaction-history updates.
- **Compliance engine:** max transaction amount, approved agents, risk threshold, blocked counterparty, and audit requirement rules.
- **Privacy mode:** hides sensitive counterparty/task details while preserving proof status, verification status, hash placeholder, and amount.
- **Transaction history:** hash, sender wallet, receiver wallet, agent, amount, gas paid in USDC, finality time, compliance status, privacy mode, explorer link, and status.
- **Reputation engine:** updates agent trust scores from completed work and verified settlement outcomes.
- **SQLite persistence:** agents, tasks, activity, escrows, settlements, transactions, treasury, and reputation persist locally.
- **Integration status panel:** visible readiness for wallet, Arc SDK, Circle USDC, escrow contract, event listener, and database.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Recharts |
| Backend | Node.js, Express |
| Persistence | SQLite runtime database with seed fixture |
| Blockchain boundary | Arc Testnet adapter, ethers provider, EIP-1193 wallet connection |
| Payment boundary | Circle USDC adapter placeholders |
| Contract reference | Solidity escrow contract |
| Styling | Custom responsive Web3 dashboard UI |

## Architecture

```text
React / Vite UI
  ↓
Express API
  ↓
Domain services
  ├─ agent orchestration
  ├─ verification engine
  ├─ reputation engine
  ├─ payment / escrow state machine
  ├─ compliance and privacy services
  └─ Arc / Circle integration adapters
  ↓
SQLite persistence
  ↓
Arc Testnet + USDC settlement boundary
```

More detail is available in:

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- [DEMO_FLOW.md](DEMO_FLOW.md)
- [ROADMAP.md](ROADMAP.md)

## Demo flow

Recommended 3-5 minute reviewer flow:

1. Open the dashboard at `http://localhost:5173/app/dashboard`.
2. Explain ACP as settlement infrastructure for autonomous AI economies.
3. Click **Run Demo** near the top of the dashboard.
4. Open **Arc Infrastructure** and show Arc-native primitives.
5. Open **Developer Mode** only when reviewers ask for adapter status, diagnostics, or the mock-to-real boundary.
6. Run **Run Micro-Payments Demo** on the Arc Infrastructure page.
7. Show compliance status and privacy mode.
8. Open **Transactions** to inspect settlement records.
9. Explain how the mock adapters map to real Arc/Circle execution.

See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for a spoken walkthrough.

## Current status

ACP is a **grant/hackathon-ready prototype with mock fallbacks**.

Real today:

- full React + Express application;
- wallet connection boundary through injected browser wallets;
- Arc Testnet configuration and network status;
- ERC-20 USDC balance-read path;
- SQLite persistence;
- transaction history and activity feed;
- backend APIs for agents, tasks, activity, stats, Arc features, transactions, micropayments, compliance, privacy, and integration status;
- visible integration readiness panel;
- reference Solidity escrow contract.

Simulated today:

- live escrow contract writes when no deployed contract/signer is configured;
- Circle USDC payment execution when credentials and wallet policies are not configured;
- production settlement events, which currently use mock hashes/finality metadata;
- cryptographic privacy proofs; privacy mode is a product-level demo control.

The mock layer is intentional. It makes the demo easy to run while clearly documenting where real Arc SDK/MCP, Circle wallets, and deployed contracts replace simulation.

## How to run locally

Prerequisites:

- Node.js 22 or later
- npm

Setup:

```bash
npm install
cp .env.example .env
npm run dev
```

Open:

- Frontend: `http://localhost:5173`
- Dashboard: `http://localhost:5173/app/dashboard`
- Backend health: `http://localhost:8787/api/health`

Build and test:

```bash
npm run build
npm test
```

## Environment variables

`.env.example` includes safe defaults and placeholders:

```env
PORT=8787
CLIENT_ORIGIN=http://localhost:5173
ARC_MODE=mock
ARC_TESTNET_RPC_URL=https://rpc.testnet.arc.network
ARC_ESCROW_CONTRACT_ADDRESS=
ARC_MCP_ENABLED=false
ACP_DATABASE_PATH=

VITE_ARC_RPC_URL=https://rpc.testnet.arc.network
VITE_ARC_CHAIN_ID=5042002
VITE_ARC_EXPLORER_URL=https://testnet.arcscan.app
VITE_CIRCLE_API_KEY=
VITE_CIRCLE_WALLET_SET_ID=
VITE_ENABLE_MOCKS=true
```

Never commit private keys, production API keys, wallet secrets, or deployer credentials.

## Mock-to-real integration path

To move ACP from prototype to production infrastructure:

1. deploy the escrow contract to Arc Testnet;
2. set `ARC_MODE=live`;
3. configure `ARC_ESCROW_CONTRACT_ADDRESS`;
4. replace mock methods in `client/src/integrations/arc/escrow.js` with Arc SDK/MCP contract calls;
5. move Circle API execution to a secure server-side adapter;
6. configure Circle wallet/payment policies outside client-exposed code;
7. reconcile live Arc receipts into `server/src/services/transaction.service.js`;
8. add production-grade indexing, monitoring, and dispute handling.

## Future roadmap

- Deployed Arc escrow contract
- Real USDC lock/release/refund flow
- Circle wallet or modular wallet settlement execution
- Arc MCP transaction execution adapter
- Live event indexer and receipt reconciliation
- Agent negotiation contracts
- Multi-agent verifier council
- Onchain reputation attestations
- Policy-backed compliance contracts
- Verifiable private settlement proofs
- Cross-chain USDC liquidity through Circle infrastructure
- Agent credit scoring, insurance, and lending

## Submission materials

- [GRANT_SUBMISSION.md](GRANT_SUBMISSION.md)
- [DEMO_SCRIPT.md](DEMO_SCRIPT.md)
- [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md)

## Security note

`contracts/AgentCommerceEscrow.sol` is a reference contract for the demo. It is not audited and must not be used to hold production funds without review, testing, deployment hardening, and operational controls.
