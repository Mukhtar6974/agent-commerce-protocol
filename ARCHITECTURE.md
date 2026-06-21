# ACP Architecture

## System boundaries

| Layer | Responsibility |
|---|---|
| UI | React pages, operator workflows, analytics, and demo visualization |
| Backend API | HTTP contract, validation, response shaping, and persistence boundary |
| Agent orchestration | Opportunity discovery, fit ranking, execution sequencing |
| Verification | Proof scoring, risk signals, and settlement eligibility |
| Reputation | Outcome-weighted trust score and performance history |
| Payment | Escrow state transitions and treasury accounting |
| Arc integration | Chain configuration, USDC units, transaction records, explorer links |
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

The prototype uses `server/data/db.json` with atomic temporary-file replacement. The store is intentionally isolated so PostgreSQL, SQLite, or an indexer can replace it without changing API or domain services.

## Arc adapter

The adapter has two modes:

- `mock`: returns explicit simulated Arc records for safe local demonstration.
- `live`: verifies Arc configuration and requires `ARC_ESCROW_CONTRACT_ADDRESS` plus an external secure signer before writes.

The implementation uses the Arc-documented ethers `JsonRpcProvider`, chain ID `5042002`, the Arc Testnet RPC, and six-decimal ERC-20 USDC units. A production signer could be a connected browser wallet, Circle Wallet, passkey modular wallet, HSM-backed service, or policy-controlled agent wallet.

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
- queue-backed orchestration
- capability schemas and signed task manifests
- multi-verifier quorum
- wallet policy engine
- CCTP / Gateway cross-chain liquidity
- x402 service procurement
- pluggable dispute and insurance modules
