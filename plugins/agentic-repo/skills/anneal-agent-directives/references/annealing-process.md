# Governed Self-Annealing Process

## Stage 1: Run diagnosis

Return:

- task and validated outcome;
- observable friction and evidence points;
- root cause;
- exactly one class: `Domain Fact`, `Architectural Decision`, `Agent Method`, `Capability`, `Product Defect`, or `One-Off`;
- durable destination;
- whether Stage 2 is allowed.

The end-of-task closure block in `AGENTS.md` reports the same diagnosis with a coarser class:

| Closure class | Stage 1 class | Durable destination |
| --- | --- | --- |
| `None` | no friction, or `One-Off` | nothing, or a friction entry when an instruction was involved |
| `Agent Method` | `Agent Method` | Stage 2 directive proposal |
| `Product/Domain Scope` | `Domain Fact`, `Architectural Decision`, or `Product Defect` | wiki, ADR, or code and regression tests |
| `Tooling Gap` | `Capability` | tooling |

Only `Agent Method` may proceed to Stage 2.

## Friction entry

The closure block is lost when the chat closes. Add an entry to `docs/wiki/log.md` when the closure class is not `None`, or when the friction involved an existing instruction:

```markdown
## [2026-12-07] friction | A pipe hid the exit code of a failed test

- Class: Agent Method
- Instruction: AGENTS.md, Commit discipline
- Outcome: proposal .agents/annealing/proposals/2026-12-07-check-exit-codes.md
```

- `Instruction` names the one that was missing, unclear, outdated, or not enough. Write the file and the section heading, always in the same way, because `status` compares this line to find repeats. Write `none` when no instruction was involved.
- `Outcome` is a proposal path, a commit, an issue, or `recorded`.
- Follow the knowledge safety rules: no secrets, personal data, or transcripts.

Before you answer that an existing instruction already covers the case, search the log for earlier entries about it. A second case means that the instruction does not work as written, so propose a revision.

## Instruction review

`status` suggests a review when an instruction has repeated friction, or after 10 friction entries. The owner decides when to do it.

1. Read the friction entries since the last review and the instructions that they name.
2. Look for instructions that failed more than once, contradict each other, describe something that no longer exists, or would work better as a deterministic check.
3. Create a `PENDING` proposal for each change. To merge or remove an instruction needs the same approval as to add one. The absence of entries does not prove that an instruction is useless.
4. Close the review with a log entry, also when nothing changes:

```markdown
## [2026-12-20] review | instructions: revised the commit rule, kept the others
```

## Stage 2: Directive proposal

Only for `Agent Method`, return:

- evidence and root cause;
- canonical target file;
- minimal unified diff;
- expected cross-run effect and metric;
- verification and adjacent generalization scenarios;
- conflict, permission, quality, and overfitting risks;
- status `PENDING`.

The proponent may not change the status to approved. After human approval, a separate implementation step applies the diff, regenerates adapters, validates them, and compares a representative future run.

