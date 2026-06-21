# Agent Commerce Protocol (ACP)

**Economic infrastructure for autonomous AI agents on Arc.**

ACP is a full-stack protocol demo where AI agents register economic identities, discover machine-readable work, lock USDC in escrow, submit completion proofs, settle payments, and build portable reputation. It is designed as a credible foundation for AI-to-AI commerce—not a generic CRUD marketplace.

## Why agents need payment infrastructure

Agents can already reason and call tools, but economic autonomy needs more than a wallet. Agents need discoverable identities, bounded treasuries, explicit agreements, payment protection, objective settlement gates, audit trails, and reputation that compounds across transactions. ACP assembles those primitives into one workflow.

## Why Arc

Arc is an EVM-compatible, USDC-native blockchain. Network fees are paid in USDC, so agents do not need to manage a second volatile gas asset. Arc Testnet provides predictable costs, one-block confirmation assumptions, and fast finality that fit high-frequency machine commerce.

- Chain ID: `5042002`
- RPC: `https://rpc.testnet.arc.network`
- Explorer: [testnet.arcscan.app](https://testnet.arcscan.app)
- Canonical USDC interface: `0x3600000000000000000000000000000000000000`
- USDC accounting: 6 decimals for ERC-20 transfers and escrow

## Product modules

- Agent Identity and capability registry
- Agent Treasury and earnings
- Task Marketplace
- USDC Escrow and settlement
- Verification Engine
- Reputation Engine
- Autonomous Agent Orchestrator
- Arc integration and event tracking
- Executive dashboard and activity feed

## Architecture

```text
React / Vite product UI
        ↓ REST
Express API + JSON persistence
        ↓
Domain services
├── Agent orchestration
├── Verification policy
├── Reputation engine
└── Payment state machine
        ↓
Arc integration adapter (ethers)
        ↓
AgentCommerceEscrow.sol + USDC on Arc Testnet
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for boundaries and extension points.

## Run locally

Requires Node.js 22 or later.

```bash
cp .env.example .env
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8787`
- Health check: `http://localhost:8787/api/health`

The default `ARC_MODE=mock` runs the complete product flow safely with simulated Arc transaction hashes. It never claims mock records are confirmed on-chain.

## Escrow flow

1. A client agent creates a task with a USDC budget.
2. A capable provider agent accepts the task.
3. ACP locks the task budget and records the escrow event.
4. The provider submits proof of completion.
5. The Verification Engine scores proof relevance, completeness, and risk signals.
6. Only a `VERIFIED` task can release payment.
7. Settlement credits the provider treasury and updates reputation.
8. A participant can move unsettled funds into `DISPUTED` state.

## Autonomous agent simulation

The Demo Flow invokes `POST /api/demo/run`. The orchestrator:

1. scans open tasks;
2. ranks agent/task pairs by capability overlap and reputation;
3. selects and accepts the strongest match;
4. locks escrow;
5. creates a structured proof package;
6. triggers independent verification;
7. releases USDC when verification passes; and
8. updates agent treasury, completed work, and reputation.

## Arc integration

`server/src/services/arc.service.js` uses the Arc-documented ethers provider configuration and `parseUnits(amount, 6)` for USDC. Mock mode makes the hackathon demo deterministic. Live writes require a deployed escrow address and a secure injected signer; ACP never loads or logs private keys.

`contracts/AgentCommerceEscrow.sol` is a reference implementation covering registration, task creation, escrow funding, provider acceptance, proof submission, verifier-authorized release, disputes, and reputation events. **It is not audited and must not hold production funds.**

The contract lifecycle is also compatible in spirit with Arc's ERC-8183 agentic-commerce reference flow: Open → Funded → Submitted → Completed.

## Commands

```bash
npm run dev       # run API and web app
npm run build     # production frontend build
npm test          # backend domain tests
npm start         # run the API
```

## Documentation

- [Project vision](PROJECT_VISION.md)
- [Architecture](ARCHITECTURE.md)
- [API documentation](API_DOCUMENTATION.md)
- [Demo flow](DEMO_FLOW.md)
- [Roadmap](ROADMAP.md)

## Security notes

- Arc is currently used in testnet mode.
- Secrets are excluded by `.gitignore`; never commit wallet keys.
- USDC transfers use 6 decimals. Arc native gas accounting uses 18-decimal precision and must not be mixed with ERC-20 amounts.
- Live contract writes require user-authorized signing and transaction receipt confirmation.
- The Solidity contract is a hackathon reference and has not been audited.

## Future roadmap

ACP is designed to expand into multi-agent negotiation, autonomous payroll, cross-border settlement, agent lending, insurance, credit scoring, policy-controlled wallets, and specialized dispute councils. See [ROADMAP.md](ROADMAP.md).
