---
title: "ADR-0040: Minor Release 0.18.0"
status: "Proposed"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["release", "npm", "semver"]
supersedes: ""
superseded_by: ""
---

# ADR-0040: Minor Release 0.18.0

## Status

**Proposed**. Giovanni Fiore asked to prepare the release ("Merge e prepara 0.18.0"). Publication waits for his explicit acceptance.

## Context

[ADR-0039](adr-0039-keep-friction-diagnoses-and-detect-repeats.md) is merged on `main` and not yet on npm. In the published 0.17.0, the diagnosis at the end of a task stays in the chat, and no session can see that a problem came back.

## Decision

1. Release the ADR-0039 work as **0.18.0** (SemVer minor).
2. Follow the procedure of [ADR-0036](adr-0036-minor-release-0-16-0.md): prepare the version and changelog in a pull request, merge it after acceptance, create the annotated tag `v0.18.0` on the merged commit, and publish the GitHub release so that `publish.yml` publishes to npm through Trusted Publishing.

## Consequences

### Positive

- **POS-001**: Repositories that run `update` start to keep their friction diagnoses, so the one-month check of ADR-0039 can begin.

### Negative

- **NEG-001**: `update` changes the generated contract and the annealing skill. Owners who customized the same lines get conflict markers to resolve.
- **NEG-002**: Agents create `PENDING` proposals without asking first, so owners see more files to review.

## Alternatives Considered

### Wait for the one-month check

- **ALT-001**: **Description**: Publish only after ADR-0039 has proved useful in a real project.
- **ALT-002**: **Rejection Reason**: The check needs the published version in that project. The change adds records and proposals, and it applies no rule on its own.

## Implementation Notes

- **IMP-001**: No file under `.github/workflows/**` changes, so the push needs no `workflow` token scope.
- **IMP-002**: After publication, check the registry, the provenance, and the npm page. Then update a repository initialized with 0.17.0 by using `npx agentic-repo-kit@0.18.0`, and confirm that `status` reports a repeated instruction.
- **IMP-003**: Record the publication check in `docs/wiki/log.md`.

## References

- **REF-001**: [ADR-0038](adr-0038-minor-release-0-17-0.md): release precedent.
- **REF-002**: [Release guide](../releasing.md)
