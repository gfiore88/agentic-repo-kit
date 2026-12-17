---
title: "ADR-0045: Minor Release 0.20.0"
status: "Proposed"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["release", "npm", "semver"]
supersedes: ""
superseded_by: ""
---

# ADR-0045: Minor Release 0.20.0

## Status

**Proposed**. The tag and the npm publication wait for the owner's acceptance.

## Context

[ADR-0044](adr-0044-fewer-manual-merges-on-update.md) is merged on `main` and not yet on npm. With 0.19.0, `update` applies no kit change to customized files when the lock predates 0.7.0, and a line that the owner edited conflicts at every release if it contains a version pin.

## Decision

1. Release the ADR-0044 work as **0.20.0** (SemVer minor), because `update` merges files that it kept before and rewrites generated files.
2. Follow the procedure of [ADR-0036](adr-0036-minor-release-0-16-0.md): prepare the version and changelog in a pull request, merge it after acceptance, create the annotated tag `v0.20.0` on the merged commit, and publish the GitHub release so that `publish.yml` publishes to npm through Trusted Publishing.

## Consequences

### Positive

- **POS-001**: Repositories created before 0.7.0 receive the kit's changes in their customized files.
- **POS-002**: Updates from 0.19.0 no longer conflict only because of version pins.

### Negative

- **NEG-001**: Repositories created before 0.7.0 can get conflict markers where `update` used to keep their files unchanged. The markers show changes that the owner had not received.
- **NEG-002**: The first update rewrites up to 30 unmodified files for one blank line each.

## Alternatives Considered

### Wait for more changes

- **ALT-001**: **Description**: Publish ADR-0044 together with later work.
- **ALT-002**: **Rejection Reason**: Every update from 0.19.0 to a later version benefits from the pin handling, so it should be in place before the next one.

## Implementation Notes

- **IMP-001**: No file under `.github/workflows/**` changes, so the push needs no `workflow` token scope.
- **IMP-002**: After publication, check the registry, the provenance, and the npm page. Then use `npx agentic-repo-kit@0.20.0` to update a repository created with 0.6.0 and one with an edited pinned line from 0.19.0.
- **IMP-003**: Record the publication check in `docs/wiki/log.md`.

## References

- **REF-001**: [ADR-0042](adr-0042-minor-release-0-19-0.md): release precedent.
- **REF-002**: [Release guide](../releasing.md)
