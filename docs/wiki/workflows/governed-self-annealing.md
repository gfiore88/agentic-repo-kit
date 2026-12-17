---
type: concept
title: Governed Self-Annealing
created: 2026-08-31
updated: 2026-12-17
---

# Governed Self-Annealing

The workflow separates authority across stages:

1. `run-evidence-analyst` inspects observable evidence after the task is validated.
2. It routes the lesson to knowledge, an ADR, tooling, product code, the run log, or `Agent Method`.
3. Only `Agent Method` reaches `directive-diff-author`.
4. The diff author creates a `PENDING` proposal with evidence, a minimal diff, validation, generalization, and risks. It cannot edit the target.
5. A human approves, revises, or rejects the proposal.
6. Only an approved exact diff may be applied and tested on a comparable future task.

This boundary prevents silent self-modification, knowledge laundering, instruction bloat, permission escalation, and test weakening.

The end-of-task closure block uses four coarse classes that map onto the run-diagnosis destinations: `None` covers runs without friction and `One-Off` incidents, `Agent Method` is the only class that enters Stage 2, `Product/Domain Scope` covers `Domain Fact`, `Architectural Decision`, and `Product Defect`, and `Tooling Gap` covers `Capability` ([ADR-0015](../../adr/adr-0015-run-efficiency-hardening-of-the-generated-kernel.md)).

## Durable diagnoses

Diagnoses are kept as `friction` entries in the knowledge log when the class is not `None` or an existing instruction was involved. A generalizable method problem becomes a `PENDING` proposal in the same task. `status` counts the entries since the last `review | instructions` entry and names repeated instructions, because a single session cannot see that a problem came back ([ADR-0039](../../adr/adr-0039-keep-friction-diagnoses-and-detect-repeats.md)).
