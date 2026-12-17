---
title: "ADR-0036: Minor Release 0.16.0"
status: "Proposed"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["release", "npm", "semver"]
supersedes: ""
superseded_by: ""
---

# ADR-0036: Minor Release 0.16.0

## Status

**Proposed**. Giovanni Fiore asked to prepare the release ("prepara la release 0.16.0"). Publication waits for his explicit acceptance.

## Context

Two accepted decisions are merged on `main` and not yet on npm:

- [ADR-0034](adr-0034-outcome-first-readme-and-reference-pages.md): the new README and package description. The npm page still shows the old ones.
- [ADR-0035](adr-0035-keep-existing-git-hooks-with-enforce-hooks.md): `--enforce hooks` keeps existing Git hooks. In the published 0.15.0, it disables them without notice.

Since the 0.15.0 release, `main` is protected. Changes go through a pull request with the `validate` check, and force pushes are blocked.

## Decision

1. Release both changes as **0.16.0** (SemVer minor).
2. Prepare the release in a pull request: the changelog section, the version in `package.json`, `package-lock.json`, and `plugin.json`, and the wiki.
3. After acceptance and merge, create the annotated tag `v0.16.0` on the merged commit of `main`, then publish the GitHub release so that `publish.yml` publishes to npm through Trusted Publishing.
4. Create the tag after the merge, not with `npm version` on the branch, because a rebase merge gives the commit a new hash.

## Consequences

### Positive

- **POS-001**: The published package no longer disables Husky hooks or hooks in `.git/hooks`.
- **POS-002**: The npm page shows the new README.

### Negative

- **NEG-001**: With `--enforce hooks`, `init` and `update` now exit with status 1 until an existing hook setup is linked to the gate.

## Alternatives Considered

### Patch release 0.15.1

- **ALT-001**: **Description**: Ship as a patch, because the main change is a fix.
- **ALT-002**: **Rejection Reason**: The release adds a hook state to `doctor`, `status`, and the JSON output, and changes exit codes.

### Wait for issues #7 and #8

- **ALT-003**: **Description**: Include the adoption of existing instruction files and the corrected `--force` help text.
- **ALT-004**: **Rejection Reason**: The hook fix should not wait for a change that still needs a design decision.

## Implementation Notes

- **IMP-001**: No file under `.github/workflows/**` changes, so the push needs no `workflow` token scope.
- **IMP-002**: After publication, check the version, the provenance, and the README, links, and diagram on the npm page. Then run `npx agentic-repo-kit@0.16.0` in a repository with Husky and update one initialized with 0.15.0.
- **IMP-003**: Record the publication check in `docs/wiki/log.md`.

## References

- **REF-001**: [ADR-0033](adr-0033-minor-release-0-15-0.md): release precedent.
- **REF-002**: [Release guide](../releasing.md)
