---
title: "ADR-0038: Minor Release 0.17.0"
status: "Proposed"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["release", "npm", "semver"]
supersedes: ""
superseded_by: ""
---

# ADR-0038: Minor Release 0.17.0

## Status

**Proposed**. Giovanni Fiore asked to prepare the release ("Merge e prepara 0.17.0"). Publication waits for his explicit acceptance.

## Context

[ADR-0037](adr-0037-adopt-existing-instruction-files-on-init.md) is merged on `main` and not yet on npm. In the published 0.16.0, `init` stops without a next step in repositories that already have a different `AGENTS.md` or `CLAUDE.md`. The README on `main` already describes the new behavior, and the GitHub page shows it.

## Decision

1. Release the ADR-0037 work as **0.17.0** (SemVer minor).
2. Follow the procedure of [ADR-0036](adr-0036-minor-release-0-16-0.md): prepare the version and changelog in a pull request, merge it after acceptance, create the annotated tag `v0.17.0` on the merged commit, and publish the GitHub release so that `publish.yml` publishes to npm through Trusted Publishing.

## Consequences

### Positive

- **POS-001**: Teams that already use a coding agent can adopt the kit in one step.
- **POS-002**: The README on GitHub and the published package describe the same behavior again.

### Negative

- **NEG-001**: This is the second minor release on the same day. Generated repositories that update twice get two version bumps.

## Alternatives Considered

### Patch release 0.16.1

- **ALT-001**: **Description**: Ship as a patch, because the change removes an obstacle in `init`.
- **ALT-002**: **Rejection Reason**: The release adds an option, a prompt, and a JSON field.

### Wait and collect more changes

- **ALT-003**: **Description**: Publish later together with other work.
- **ALT-004**: **Rejection Reason**: New users arrive now, and the README already describes behavior that the published version lacks.

## Implementation Notes

- **IMP-001**: No file under `.github/workflows/**` changes, so the push needs no `workflow` token scope.
- **IMP-002**: After publication, wait until the npm registry lists the version, which took about seven minutes for 0.16.0. Then check the provenance and the npm page, and adopt a repository with existing instruction files by using `npx agentic-repo-kit@0.17.0`.
- **IMP-003**: Record the publication check in `docs/wiki/log.md`.

## References

- **REF-001**: [ADR-0036](adr-0036-minor-release-0-16-0.md): release precedent.
- **REF-002**: [Release guide](../releasing.md)
