# ACP Submission Checklist

## Local app readiness

- [x] App runs locally with frontend and backend.
- [x] Backend health endpoint responds.
- [x] Dashboard loads at `http://localhost:5173/app/dashboard`.
- [x] `npm run build` passes.
- [x] Backend tests pass with `npm test`.
- [x] `.env.example` is included.

## Documentation

- [x] README explains what ACP is.
- [x] README explains the problem.
- [x] README explains why autonomous agents need settlement infrastructure.
- [x] README explains why Arc is the right infrastructure.
- [x] README lists core features.
- [x] README lists tech stack.
- [x] README includes demo flow.
- [x] README documents current prototype/mock fallback status.
- [x] README includes future roadmap.
- [x] README explains how to run locally.
- [x] Grant submission document created.
- [x] Demo script created.
- [x] Mock-vs-real integration boundary documented.

## Demo assets

- [ ] Screenshots ready.
- [ ] Demo video recorded or planned.
- [x] Arc features visible in the app.
- [x] Arc Infrastructure page available.
- [x] Transaction History page available.
- [x] Integration Status panel available under Developer Mode.
- [x] Autonomous economy demo available.
- [x] Micro-payments demo available.
- [x] Compliance engine visible.
- [x] Privacy mode visible.

## Repository hygiene

- [x] No private keys committed.
- [x] `.env` files ignored.
- [x] SQLite runtime database ignored.
- [x] `.env.example` contains placeholders only.
- [x] Mock mode is clearly labeled.
- [x] Arc/Circle production boundaries are documented.
- [ ] Final commit created.
- [ ] GitHub repo pushed.

## Reviewer notes

- ACP currently runs in `ARC_MODE=mock` by default.
- Mock fallback is intentional so reviewers can run the demo without private keys, Circle credentials, or deployed contracts.
- The production path is documented in README, ARCHITECTURE, DEMO_FLOW, ROADMAP, and GRANT_SUBMISSION.
