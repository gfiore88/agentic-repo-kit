---
title: "ADR-0043: Report an Unreadable Knowledge Base in verify"
status: "Accepted"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["verify", "knowledge-lint", "ci", "hooks"]
supersedes: ""
superseded_by: ""
---

# ADR-0043: Report an Unreadable Knowledge Base in verify

## Status

**Accepted** by Giovanni Fiore on 2026-12-17 ("Accetto l'ADR-0043").

## Context

`verify` runs the knowledge lint and reports its findings. When the lint cannot run at all, `verify` ignores the error and says `compliant`. The CI gate and the pre-push hook rely on `verify`, so a change that deletes the wiki index passes both.

The code has accepted this since the first version of `verify`, with the comment "No knowledge base to lint is not a governance violation on its own". That is right for a folder without the kit. But the code ignores every error, and [ADR-0015](adr-0015-run-efficiency-hardening-of-the-generated-kernel.md) later promised that "the gate cannot pass a repository that lint reports unhealthy" (POS-003).

These are the results with 0.18.0 and with a prototype of the decision below:

| Repository | `knowledge lint` | `verify` now | `verify`, prototype |
| :--- | :--- | :--- | :--- |
| Initialized, complete | healthy | compliant | compliant |
| Initialized, `docs/wiki/index.md` deleted | error | **compliant** | non-compliant |
| Initialized, `docs/wiki/` deleted | error | **compliant** | non-compliant |
| Initialized, one wiki page cannot be read | error | **compliant** | non-compliant |
| Empty folder | error | compliant | compliant |
| Clone of a project that uses `--git-exclude` | error | compliant | compliant |
| Linked worktree of such a project | error | compliant | compliant |

In the last two rows the kit's files are not in the checkout. Those projects keep the kit private, and `verify` must not fail there.

`doctor` is healthy in the rows with deleted wiki files, because it does not check files that the owner maintains. This is intended and does not change.

## Decision

1. **Report the error when the kit is present.** If the knowledge lint cannot run and `scaffold.lock` exists, `verify` adds a `knowledge` violation with the reason, and exits with status 1. An unreadable or invalid lock also counts as present.
2. **Accept a folder without the kit.** Without `scaffold.lock`, a missing `docs/wiki/index.md` is not a violation, as today. Any other error is reported, because a wiki that exists but cannot be read was not checked.
3. **Say how to fix it.** For a missing index, the message says to restore `docs/wiki/index.md` from Git, or to run `update`, which creates a new one from the template.

## Consequences

### Positive

- **POS-001**: The CI gate and the pre-push hook stop a change that deletes the wiki index.
- **POS-002**: `verify` and `knowledge lint` agree in every initialized repository, as ADR-0015 promises.
- **POS-003**: An unexpected error in the lint becomes visible instead of counting as success.

### Negative

- **NEG-001**: `verify` becomes stricter. A project that commits `scaffold.lock` but has removed the wiki or keeps it out of Git will fail after it updates the kit. It can restore the index with `update`, or exclude all the kit's files.
- **NEG-002**: A change that deletes both `scaffold.lock` and the wiki still passes. `doctor` reports that state, but the gate does not run `doctor`. The gate protects against mistakes, and someone who wants to remove the kit can also remove the gate.

## Alternatives Considered

### Fail in every folder without a wiki

- **ALT-001**: **Description**: Treat a missing index as a violation everywhere.
- **ALT-002**: **Rejection Reason**: The pre-push hook would block linked worktrees of projects that use `--git-exclude`, where the kit's files are absent on purpose.

### Print a warning

- **ALT-003**: **Description**: Keep exit status 0 and print a warning.
- **ALT-004**: **Rejection Reason**: Hooks and CI read the exit status. The change would still pass.

### Check only the changed files

- **ALT-005**: **Description**: Report a violation when the change set deletes the index.
- **ALT-006**: **Rejection Reason**: It misses an index that is already gone, a wiki that cannot be read, and runs without `--changed`.

### Make `doctor` check the index

- **ALT-007**: **Description**: Report the missing index in `doctor`.
- **ALT-008**: **Rejection Reason**: The gate does not run `doctor`, and the index belongs to the owner, not to the kernel.

## Implementation Notes

- **IMP-001**: Write the tests first: each row of the table, an invalid lock, the message for a missing index, the exit status of the CLI, and `--json`.
- **IMP-002**: Change only the `catch` in `verify.mjs`. Give the missing-index error a code in `knowledge.mjs`, so that `verify` does not compare message text. `knowledge lint` keeps its output.
- **IMP-003**: The test "kit-managed adapter files do not trip the ADR gate" writes a lock without a wiki. Add a minimal valid wiki to its setup and keep its assertions. The other 178 tests pass with the prototype.
- **IMP-004**: Update `docs/enforcement.md`, the changelog, and the wiki. Release as a minor version under its own release ADR, because the gate becomes stricter.
- **IMP-005**: Clarified during implementation: `knowledge lint` says "Missing docs/wiki/index.md" only when the file does not exist. When access to it is denied, it now shows that error instead.

## References

- **REF-001**: [ADR-0008](adr-0008-governance-verification-and-enforcement-adapters.md): the `verify` command and its projections.
- **REF-002**: [ADR-0015](adr-0015-run-efficiency-hardening-of-the-generated-kernel.md): parity between `verify` and `knowledge lint`.
- **REF-003**: [ADR-0005](adr-0005-local-git-exclude-for-restricted-repositories.md): projects that keep the kit out of Git.
