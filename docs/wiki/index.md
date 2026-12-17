---
type: index
title: Knowledge Index
created: 2026-08-31
updated: 2026-12-17
---

# Knowledge Index

Read this page first and open only the documents relevant to the active task.

## Product

- [Agentic Repository Kernel PRD](../product/prd-0001-agentic-repository-kernel.md): product outcomes, requirements, and rollout.
- [Developer Branding and Showcase PRD](../product/prd-0002-developer-branding-and-showcase.md): developer showcase, visual standards, and npm discovery.
- [Local Git Exclude Governance PRD](../product/prd-0003-local-git-exclude-governance.md): zero-footprint local exclusions via `.git/info/exclude` for enterprise and client repositories.
- [Mandatory Annealing Closure and Provenance Inheritance PRD](../product/prd-0004-mandatory-annealing-closure-and-provenance-inheritance.md): closing annealing blocks and page-level source inheritance.
- [Kernel Update and Upgrade Command PRD](../product/prd-0005-kernel-update-and-upgrade-command.md): non-destructive upgrades preserving project documentation.
- [Governance Enforcement Modes PRD](../product/prd-0006-governance-enforcement-modes.md): turning advisory PRD/ADR discipline into an opt-in deterministic guarantee.
- [Fast-Lane Task Approval PRD](../product/prd-0007-fast-lane-task-approval.md): accepted low-risk tier that accepts small task ADRs without stopping (at most 5 files and 200 lines, with tests); each ADR is reviewed afterwards, and with `--enforce ci` CI blocks merges until the review.

## Architecture

- [Hybrid distribution and runtime adapters](../adr/adr-0001-hybrid-distribution-and-runtime-adapters.md): accepted packaging and adapter decision.
- [GitHub publication and README baseline](../adr/adr-0002-github-repository-publication-and-readme-baseline.md): accepted repository visibility, first push, and documentation decision.
- [npm publication, license, and automation](../adr/adr-0003-npm-publication-license-and-release-automation.md): accepted package name, MIT license, first publication, and Trusted Publishing decision.
- [README redesign, showcase assets, and patch release](../adr/adr-0004-readme-redesign-visual-assets-and-patch-release.md): accepted developer showcase layout, metadata keywords, and 0.1.1 release plan.
- [Local Git exclude for restricted repositories](../adr/adr-0005-local-git-exclude-for-restricted-repositories.md): accepted `.git/info/exclude` management, CLI flags, and delimiter block format.
- [Mandatory annealing closure and page provenance](../adr/adr-0006-mandatory-annealing-closure-and-page-provenance.md): accepted mandatory ADR completion diagnosis and page-level provenance.
- [Kernel update command and user knowledge preservation](../adr/adr-0007-kernel-update-command-and-user-knowledge-preservation.md): accepted update mechanics, knowledge preservation, and lockfile syncing.
- [Governance verification command and enforcement adapters](../adr/adr-0008-governance-verification-and-enforcement-adapters.md): accepted canonical `verify` engine with opt-in CI and local-hook projections.
- [GitHub Actions Node 24 runtime currency](../adr/adr-0009-github-actions-node24-runtime-currency.md): accepted bump of `checkout`/`setup-node` action majors to `@v5` across workflows, the canonical generator, and skill examples.
- [Release workflow scope note and Actions currency follow-up](../adr/adr-0010-release-workflow-scope-and-actions-currency-followup.md): accepted `releasing.md` token-scope note and `upload-artifact@v5` currency bump.
- [Wiki taxonomy and curation hardening](../adr/adr-0011-wiki-taxonomy-and-curation-hardening.md): accepted three-layer contract, optional taxonomy, contradictions/log formats, and additive lint checks.
- [Mandatory per-page wiki frontmatter](../adr/adr-0012-mandatory-per-page-wiki-frontmatter.md): accepted structured frontmatter and its lint validation (deferred follow-up to ADR-0011).
- [Lock-aware update and governance gate hardening](../adr/adr-0013-lock-aware-update-and-governance-gate-hardening.md): accepted conflict-safe `update`, orphan cleanup, lock-derived git excludes, ADR references and pinned enforcement, registry consolidation, and skill profiles.
- [Minor release 0.7.0](../adr/adr-0014-minor-release-0-7-0.md): accepted SemVer minor release of the ADR-0013 work.
- [Run-efficiency hardening of the generated kernel](../adr/adr-0015-run-efficiency-hardening-of-the-generated-kernel.md): accepted lint accuracy, verify/lint parity, ADR number integrity, resolvable `npx` invocation, consistent directives, proportional skill loading, and a read-only `status` digest.
- [Minor release 0.8.0](../adr/adr-0016-minor-release-0-8-0.md): accepted SemVer minor release of the ADR-0015 work.
- [Version-pinned projected invocation and tolerant frontmatter parsing](../adr/adr-0017-version-pinned-projected-invocation-and-tolerant-frontmatter-parsing.md): accepted pinning of generated CLI instructions to the generating version, plus CRLF- and comment-tolerant frontmatter parsing.
- [Patch release 0.8.1](../adr/adr-0018-patch-release-0-8-1.md): accepted SemVer patch release of the ADR-0017 work.
- [Low-risk ADR tier with per-task review](../adr/adr-0019-low-risk-adr-tier-with-per-task-review.md): accepted implementation of PRD-0007: `gate.json` policy, `verify` eligibility and review checks, tier ADRs, and the CI merge gate.
- [Minor release 0.9.0](../adr/adr-0020-minor-release-0-9-0.md): accepted SemVer minor release of the ADR-0019 work.
- [Explicit low-risk tier opt-in for existing repositories](../adr/adr-0021-explicit-low-risk-tier-opt-in-for-existing-repositories.md): accepted `update --enable-low-risk`, plus a fix so that `update` never enables the tier without that flag.
- [Minor release 0.10.0](../adr/adr-0022-minor-release-0-10-0.md): accepted SemVer minor release of the ADR-0021 work.
- [Patch release 0.10.1](../adr/adr-0023-patch-release-0-10-1.md): accepted SemVer patch release of the README and governance wording fixes, so the npm page shows them.
- [Lock diagnostics and explicit adoption without scaffold.lock](../adr/adr-0024-lock-diagnostics-and-explicit-adoption-without-scaffold-lock.md): accepted distinct `update` and `doctor` messages for a missing, unreadable, or invalid lock, and `update --adopt` for repositories that have the kernel but lost the lock.
- [Minor release 0.11.0](../adr/adr-0025-minor-release-0-11-0.md): accepted SemVer minor release of the ADR-0024 work.
- [Untracked kernel warning and worktree-aware Git metadata](../adr/adr-0026-untracked-kernel-warning-and-worktree-aware-git-metadata.md): accepted `doctor` warning for kit files that are neither committed nor excluded, and exclusions and the hooks path written where Git reads them in linked worktrees.
- [Minor release 0.12.0](../adr/adr-0027-minor-release-0-12-0.md): accepted SemVer minor release of the ADR-0026 work.
- [Automatic three-way merge of customized kernel files on update](../adr/adr-0028-automatic-three-way-merge-of-customized-kernel-files-on-update.md): accepted merge of customized kernel files against a base rebuilt from the version in the lock, with conflict markers instead of an aborted update.
- [Minor release 0.13.0](../adr/adr-0029-minor-release-0-13-0.md): accepted SemVer minor release of the ADR-0028 work.
- [Customized kernel files are reported, not unhealthy](../adr/adr-0030-customized-kernel-files-are-reported-not-unhealthy.md): accepted `doctor` health that ignores customized kernel files (still listed), pending kit changes, and `doctor --strict`.
- [Minor release 0.14.0](../adr/adr-0031-minor-release-0-14-0.md): accepted SemVer minor release of the ADR-0030 work.
- [Branded interactive console for init, update, and help](../adr/adr-0032-branded-interactive-console-for-init-update-and-help.md): accepted dependency-free branded terminal layout (block wordmark, colored plan, next steps) shown only in interactive terminals, with no install-time banner.
- [Minor release 0.15.0](../adr/adr-0033-minor-release-0-15-0.md): accepted SemVer minor release of the ADR-0032 work.
- [Outcome-first README and separate reference pages](../adr/adr-0034-outcome-first-readme-and-reference-pages.md): accepted README rewrite with a real self-annealing case, stated limits, and four reference pages; replaces the README layout of ADR-0004.
- [Keep existing Git hooks with --enforce hooks](../adr/adr-0035-keep-existing-git-hooks-with-enforce-hooks.md): accepted installer that never replaces existing hooks, a block that links the gate to them, and the hook state in `doctor` and `status`.
- [Minor release 0.16.0](../adr/adr-0036-minor-release-0-16-0.md): accepted SemVer minor release of the ADR-0034 and ADR-0035 work, prepared in a pull request and tagged after the merge.
- [Adopt existing instruction files on init](../adr/adr-0037-adopt-existing-instruction-files-on-init.md): accepted opt-in that keeps the owner's `AGENTS.md`, `CLAUDE.md`, and similar files below the kit's text, with `--keep-instructions` for non-interactive runs.
- [Minor release 0.17.0](../adr/adr-0038-minor-release-0-17-0.md): accepted SemVer minor release of the ADR-0037 work.
- [Keep friction diagnoses and detect repeats](../adr/adr-0039-keep-friction-diagnoses-and-detect-repeats.md): accepted log entries for friction, proposals created in the same task, and repeated instructions shown by `status`.
- [Minor release 0.18.0](../adr/adr-0040-minor-release-0-18-0.md): accepted SemVer minor release of the ADR-0039 work.
- [Keep rewritten kernel files on update](../adr/adr-0041-keep-rewritten-kernel-files-on-update.md): accepted merge on meaningful common lines only, and a rewritten file kept unchanged with a list of the kit's changes.
- [Minor release 0.19.0](../adr/adr-0042-minor-release-0-19-0.md): accepted SemVer minor release of the ADR-0041 and ADR-0043 work.
- [Report an unreadable knowledge base in verify](../adr/adr-0043-report-an-unreadable-knowledge-base-in-verify.md): accepted violation when the kit is present and the knowledge lint cannot run.
- [Fewer manual merges on update](../adr/adr-0044-fewer-manual-merges-on-update.md): accepted base for locks without a version, found by file hashes, and a merge that ignores the kit's own version pins.
- [Minor release 0.20.0](../adr/adr-0045-minor-release-0-20-0.md): accepted SemVer minor release of the ADR-0044 work.
- [Overview](overview.md): concise system model and terminology.
- [Kernel and adapters](architecture/kernel-and-adapters.md): canonical kernel, generated projections, selection, and integrity.
- [Upstream content and provenance](architecture/upstream-content-and-provenance.md): imported sources, pins, licenses, and refresh policy.

## Workflows

- [Knowledge and decision lifecycle](workflows/knowledge-and-decision-lifecycle.md): wiki ingest/lint and PRD/ADR gates.
- [Governed self-annealing](workflows/governed-self-annealing.md): diagnosis, proposal, approval, application, and validation stages.

## Operations

- [Open questions](open-questions.md): unresolved design and delivery questions.
- [Knowledge log](log.md): chronological knowledge changes.
- [Release guide](../releasing.md): first npm publication and subsequent OIDC release procedure.
