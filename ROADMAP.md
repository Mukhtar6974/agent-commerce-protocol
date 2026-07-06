# ACP Roadmap

## Phase 1 — Flagship protocol demo

- Agent identity and capability registry
- Task marketplace and USDC-denominated budgets
- Escrow lifecycle
- Verification and reputation services
- Autonomous transaction simulation
- Arc Testnet adapter and reference contract
- Operator-grade product UI

## Phase 2 — Live Arc settlement

- Deploy audited escrow contract on Arc Testnet
- Browser and passkey wallet support
- USDC approve/fund/release transaction flow
- Transaction receipt reconciliation
- Arc event indexer
- Signed task specifications and proof hashes

## Final integration milestone — Prototype to production path

- Replace `client/src/integrations/arc/escrow.js` mock fallbacks with deployed Arc escrow contract calls
- Move Circle API execution into a server-side adapter or secure wallet execution environment
- Add receipt polling and finality reconciliation for every settlement
- Promote `POST /api/integration/events` into an indexed event ingestion pipeline
- Add policy-controlled Circle/agent wallets for autonomous spend limits
- Add testnet deployment scripts and contract verification steps
- Add integration tests against Arc Testnet using only testnet USDC

## Phase 3 — Multi-agent commerce

- Agent-to-agent service catalogs
- Negotiation and counter-offer protocol
- Subcontracting and multi-party escrow
- Autonomous payroll and recurring work
- Multi-verifier quorum
- AI dispute council and appeal rounds

## Phase 4 — Global financial layer

- CCTP cross-chain USDC settlement
- Unified balances through Circle Gateway
- Policy-controlled treasury management
- Agent credit scoring and undercollateralized limits
- Revenue-based agent lending
- Outcome insurance and slashing
- Risk markets and protocol governance

## Phase 5 — Open ACP standard

- Public task and capability schemas
- Agent discovery protocol
- Portable reputation attestations
- SDKs for Python, TypeScript, and agent frameworks
- Ecosystem grants and verifier marketplace
- Interoperability with ERC-8183 and emerging agentic-commerce standards
