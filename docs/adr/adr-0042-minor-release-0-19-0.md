---
title: "ADR-0042: Minor Release 0.19.0"
status: "Proposed"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["release", "npm", "semver"]
supersedes: ""
superseded_by: ""
---

# ADR-0042: Minor Release 0.19.0

## Status

**Proposed**. The tag and the npm publication wait for the owner's acceptance.

## Context

[ADR-0041](adr-0041-keep-rewritten-kernel-files-on-update.md) is merged on `main` and not yet on npm. In the published versions 0.13.0 to 0.18.0, `update` can insert a kit paragraph into an unrelated section of a rewritten `AGENTS.md`, and no check reports it.

## Decision

1. Release the ADR-0041 work as **0.19.0** (SemVer minor), because `update` treats rewritten files in a new way and its JSON output has a new field.
2. Follow the procedure of [ADR-0036](adr-0036-minor-release-0-16-0.md): prepare the version and changelog in a pull request, merge it after acceptance, create the annotated tag `v0.19.0` on the merged commit, and publish the GitHub release so that `publish.yml` publishes to npm through Trusted Publishing.

## Consequences

### Positive

- **POS-001**: Projects with their own `AGENTS.md` update without conflict markers and without misplaced rules.

### Negative

- **NEG-001**: For a rewritten file, `update` now exits with status 0 instead of 1. Scripts that relied on the failure to notice kit changes must read the output or `rewritten` in the JSON report.
- **NEG-002**: The release does not repair files that already contain a misplaced paragraph. The changelog says how to look for it.

## Alternatives Considered

### Publish a patch release

- **ALT-001**: **Description**: Publish 0.18.1 with the fix for misplaced lines only.
- **ALT-002**: **Rejection Reason**: ADR-0041 was accepted and tested as one change, and rewritten files would still receive large conflict blocks.

## Implementation Notes

- **IMP-001**: No file under `.github/workflows/**` changes, so the push needs no `workflow` token scope.
- **IMP-002**: After publication, check the registry, the provenance, and the npm page. Then use `npx agentic-repo-kit@0.19.0` to update one repository with a rewritten `AGENTS.md` and one with a customized one.
- **IMP-003**: Record the publication check in `docs/wiki/log.md`.

## References

- **REF-001**: [ADR-0040](adr-0040-minor-release-0-18-0.md): release precedent.
- **REF-002**: [Release guide](../releasing.md)
