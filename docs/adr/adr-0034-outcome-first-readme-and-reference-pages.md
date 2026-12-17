---
title: "ADR-0034: Outcome-First README and Separate Reference Pages"
status: "Accepted"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["readme", "documentation", "npm", "branding"]
supersedes: ""
superseded_by: ""
---

# ADR-0034: Outcome-First README and Separate Reference Pages

## Status

**Accepted** by Giovanni Fiore on 2026-12-17, who asked to merge pull request #9 ("fai il merge"). This ADR replaces the README layout decided in ADR-0004 and the matching success criteria in PRD-0002. The rest of both documents stays in force.

## Context

The README has grown to about 3,700 words. It opens with the category of the product ("a governed, knowledge-first operating kernel") and explains update merges, lock recovery, and enforcement before a new reader knows what the kit is for. The self-annealing pattern, which brings readers from the published gist and from social posts, is the fourth of six pillars and has two sentences.

A review of the README against the code and the published 0.15.0 package also found behavior that a new user needs to know and that the README does not state:

- `init` stops without writing when the repository already has a different `AGENTS.md` or `CLAUDE.md`.
- `--enforce hooks` replaces an existing `core.hooksPath`, which disables hooks managed by tools such as Husky.
- `verify` reads the ADR status written in the file, so it cannot prove that a person accepted the decision.

npm shows the README from the published tarball and rewrites relative links to the `HEAD` of the GitHub repository.

## Decision

- Open the README with the outcome, the two commands that try the kit, and one real self-annealing case.
- State the limits: when not to use the kit, how many files it adds, what is enforced, and how to adopt it in a repository that already has instruction files.
- Move reference material, unchanged in substance, to `docs/cli.md`, `docs/updating.md`, `docs/enforcement.md`, and `docs/prompts.md`.
- Replace the Unicode architecture map and the comparison table with one diagram stored in the repository at `docs/assets/self-annealing.png`, with alternative text that carries the same information.
- Align the `package.json` description with the new opening.
- Release the change to npm as a patch after it is merged to `main`, under its own release ADR.

## Consequences

### Positive

- **POS-001**: A new reader learns what the kit does, sees an example, and can try it from the first screens.
- **POS-002**: The README states the adoption limits before a user meets them.
- **POS-003**: Each reference page covers one subject and can grow without lengthening the README.

### Negative

- **NEG-001**: Reference material is one click away instead of on the same page.
- **NEG-002**: Links from the npm page follow `HEAD`, so they can describe a newer version than the installed one.
- **NEG-003**: The file counts in the README belong to version 0.15.0 and need a check when the blueprint changes.

## Alternatives Considered

### Edit the current README in place

- **ALT-001**: **Description**: Change the opening and keep every section.
- **ALT-002**: **Rejection Reason**: The length and the order of the sections are the main problem, and a new opening does not change them.

### Publish a documentation site

- **ALT-003**: **Description**: Move all documentation to a hosted site.
- **ALT-004**: **Rejection Reason**: It adds hosting and maintenance, and four Markdown pages are enough for the current content.

### Draw the diagram in Mermaid

- **ALT-005**: **Description**: Keep the diagram as text in the README.
- **ALT-006**: **Rejection Reason**: GitHub renders Mermaid, but the npm package page shows its source code.

## Implementation Notes

- **IMP-001**: Merge to `main` before the npm release. Otherwise, the npm page links to reference pages that do not exist yet.
- **IMP-002**: On acceptance, record the amendment in PRD-0002 and update the wiki index and log.
- **IMP-003**: After the release, check the links and the diagram on the npm package page.
- **IMP-004**: The defects found in the review are tracked as separate issues and need their own ADRs. This task changes documentation only.

## References

- **REF-001**: [ADR-0004](adr-0004-readme-redesign-visual-assets-and-patch-release.md)
- **REF-002**: [PRD-0002](../product/prd-0002-developer-branding-and-showcase.md)
- **REF-003**: [Release guide](../releasing.md)
- **REF-004**: [Governed Agent Self-Annealing](https://gist.github.com/gfiore88/c0dff64209c0e8d94a0654dd1b74399e)
