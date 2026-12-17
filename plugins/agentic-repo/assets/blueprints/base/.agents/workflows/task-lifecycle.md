# Governed Task Lifecycle

1. Bootstrap context with `npx agentic-repo-kit status`, then the index, active specs, and decisions it points to.
2. Run PRD eligibility; important undecided product scope enters Draft PRD discovery.
3. Create the mandatory task ADR with the official skill, starting from `npx agentic-repo-kit adr new --title "<title>"`, set it to `Proposed`, and pause for human acceptance. Follow-up work inside an already `Accepted` ADR's scope cites it as `ADR-NNNN` instead. A task that qualifies for the low-risk tier in `docs/adr/gate.json` uses `npx agentic-repo-kit adr new --tier low-risk` and proceeds; its human review is recorded before it merges to the default branch.
4. Define acceptance criteria and verification evidence.
5. Plan small dependency-ordered slices.
6. Implement with appropriate lifecycle skills and continuous verification.
7. Run QA, security, documentation, and knowledge gates.
8. Validate the complete outcome.
9. Conclude with the mandatory **End-of-Task Annealing Diagnosis** block; keep findings as `friction` log entries, and create `PENDING` proposals without silent policy mutation.
