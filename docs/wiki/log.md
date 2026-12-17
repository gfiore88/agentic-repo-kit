---
type: log
title: Knowledge Log
created: 2026-08-31
updated: 2026-12-17
---

# Knowledge Log

## [2026-12-17] release | 0.20.0 publication check

- The npm registry lists `latest` 0.20.0 with an SLSA v1 provenance attestation. The package has no dependencies and no install scripts.
- `npx agentic-repo-kit@0.20.0 update --yes` merged a contract from 0.19.0 with an edited pinned line, without conflicts, and moved all 18 pins. It merged the customized `AGENTS.md` of a repository created with 0.6.0 and wrote the version into its lock.

## [2026-12-17] release | 0.20.0

- Accepted ADR-0045 and released the ADR-0044 work as 0.20.0 (SemVer minor), with the same procedure as 0.16.0; published via the GitHub release and the Trusted Publishing workflow.
- Pre-publish checks on the packed 0.20.0: a new repository with all 8 adapters and `--enforce ci` is healthy under `doctor --strict` and passes `knowledge lint` and `verify`, and no generated file ends with a blank line. A contract from 0.19.0 with an edited pinned line merged without conflicts and moved all 18 pins. A repository created with 0.6.0 merged its customized `AGENTS.md`, which 0.19.0 kept without applying any change, and its lock now records the version.

## [2026-12-17] implementation | Fewer manual merges on update

- Accepted and implemented ADR-0044. `update` finds the base of a lock without a version by the file hashes, moves the kit's own version pins before it merges, and generated files end with one newline.
- On a temporary copy of a private project created with 0.6.0, `update` found the base without any change to the lock and left conflicts only in the four files where the owner and the kit changed the same rule.

## [2026-12-17] decision | Fewer manual merges on update proposed

- Proposed ADR-0044. `update` applies no kit change to customized files when the lock predates 0.7.0, and an edited line with a version pin conflicts at every release. In a prototype, file hashes found the base for repositories created with 0.1.0, 0.2.2, and 0.6.0, and edited pinned lines from 0.15.0 and 0.18.0 merged without conflicts. The proposal also removes an extra blank line at the end of 30 generated files. Implementation waits for the owner's acceptance.

## [2026-12-17] release | 0.19.0 publication check

- The npm registry lists `latest` 0.19.0 with an SLSA v1 provenance attestation. The package has no dependencies and no install scripts.
- `npx agentic-repo-kit@0.19.0 update --yes` merged a customized `AGENTS.md` from 0.18.0 and moved all 18 version pins. It left a rewritten one from 0.15.0 identical and listed three changes. `verify` failed after the wiki index was deleted.

## [2026-12-17] release | 0.19.0

- Accepted ADR-0042, extended to ADR-0043, and released the ADR-0041 and ADR-0043 work as 0.19.0 (SemVer minor), with the same procedure as 0.16.0; published via the GitHub release and the Trusted Publishing workflow.
- Pre-publish checks on the packed 0.19.0: a new repository with all 8 adapters and `--enforce ci` is healthy under `doctor --strict` and passes `knowledge lint` and `verify`. `update --yes` merged a customized contract from 0.18.0 without conflict markers and moved all 18 version pins. A rewritten contract from 0.15.0 stayed identical and received a list of three changes, and a second update listed nothing. With 0.18.0, the same file would receive conflict markers. `verify` fails when the wiki index is deleted and passes in a clone and a linked worktree of a project that uses `--git-exclude`.

## [2026-12-17] implementation | verify reports an unreadable knowledge base

- Accepted and implemented ADR-0043. With `scaffold.lock` present, `verify` fails when the knowledge lint cannot run, and the message for a missing index says how to restore it. A checkout without the kit's files still passes.

## [2026-12-17] decision | Unreadable knowledge base in verify proposed

- Proposed ADR-0043. `verify` ignores every error of the knowledge lint, so it accepts an initialized repository whose `docs/wiki/index.md` was deleted, and the CI gate and the pre-push hook let the change pass. The proposal reports the error when `scaffold.lock` exists and still accepts a checkout without the kit's files. Implementation waits for the owner's acceptance.

## [2026-12-17] implementation | Rewritten kernel files are kept

- Accepted and implemented ADR-0041. `update` no longer attaches kit changes to blank lines, and it leaves a file with less than 20% of the kit's lines unchanged and lists the kit's changes.
- On temporary copies of four private projects, the two rewritten contracts stayed identical and received a list of three changes, and the two customized ones merged without conflicts, as before.

## [2026-12-17] decision | Rewritten kernel files on update proposed

- Proposed ADR-0041. In two private projects that had replaced the kit's `AGENTS.md` with their own, `update` to 0.18.0 wrote conflict blocks in unrelated places and inserted one kit paragraph outside the markers, where no check reports it. A generic file reproduces it. The merge attaches changes to blank lines. A prototype that ignores them leaves no misplaced line and passes all 171 tests. Implementation waits for the owner's acceptance.

## [2026-12-17] release | 0.18.0 publication check

- The npm registry lists `latest` 0.18.0 with an SLSA v1 provenance attestation. The package has no dependencies and no install scripts. `npx` could not find the version for several minutes after the workflow finished.
- `npx agentic-repo-kit@0.18.0 update --yes` merged a customized `AGENTS.md` in a repository initialized with 0.17.0 and moved all 18 version pins. `status` then named an instruction with two friction entries and suggested a review.

## [2026-12-17] release | 0.18.0

- Accepted ADR-0040 and released the ADR-0039 work as 0.18.0 (SemVer minor), with the same procedure as 0.16.0; published via the GitHub release and the Trusted Publishing workflow.
- Pre-publish checks on the packed 0.18.0: a new repository with all 8 adapters and `--enforce ci` is healthy under `doctor --strict` and passes `knowledge lint` and `verify`. `update --yes` merged a contract with the owner's own sections in a repository initialized with 0.17.0, without conflict markers, and moved all 18 version pins. `status` then reported a repeated instruction. A dry run on a copy of a private project that uses 0.14.0 planned one clean merge and no conflicts.

## [2026-12-17] implementation | Friction diagnoses are kept

- Accepted and implemented ADR-0039 for issue #16. The contract, the annealing skill, and the task lifecycle ask for a `friction` log entry, and `status` reports repeated instructions and suggests a review.
- In one trial, a new agent that did not know the purpose of the test recorded the friction, recognized it as the second case for the same instruction, and created a `PENDING` proposal.

## [2026-12-17] decision | Durable friction diagnoses proposed

- Proposed ADR-0039 for issue #16. In one private project, 10 of 100 closing diagnoses were classified `Agent Method` and none produced a proposal file. Three sessions repeated a variant of a problem that an approved rule was meant to prevent, and no session could see the others. The ADR keeps diagnoses in the log and reports repeated instructions. Implementation waits for the owner's acceptance.

## [2026-12-17] release | 0.17.0 publication check

- The npm registry lists `latest` 0.17.0 with an SLSA v1 provenance attestation, about two minutes after the workflow finished. The package has no dependencies and no install scripts. The npm page of 0.17.0 shows the current README and loads the diagram.
- `npx agentic-repo-kit@0.17.0 init --keep-instructions` kept an existing `AGENTS.md` text byte for byte and replaced a `CLAUDE.md` link to it; a later `update` exited 0. `update --yes` merged a customized `AGENTS.md` in a repository initialized with 0.16.0 and moved all 18 version pins.

## [2026-12-17] release | 0.17.0

- Accepted ADR-0038 and released the ADR-0037 work as 0.17.0 (SemVer minor), with the same procedure as 0.16.0; published via the GitHub release and the Trusted Publishing workflow.
- Pre-publish checks on the packed 0.17.0: a new repository with all 8 adapters and `--enforce ci` is healthy under `doctor --strict` and passes `knowledge lint` and `verify`. `--keep-instructions` kept an existing `AGENTS.md` text byte for byte, and `update` then exited 0. `update --yes` merged a customized `AGENTS.md` in a repository initialized with 0.16.0 and moved all 18 version pins.

## [2026-12-17] implementation | Existing instruction files can be adopted

- Accepted and implemented ADR-0037 for issues #7 and #8. `init` adopts existing instruction files after a separate confirmation or with `--keep-instructions`. Interactive answers were checked in a pseudo-terminal: the default writes nothing.
- Links are replaced only when they lead to `AGENTS.md`, a limit added during implementation and recorded in the ADR.

## [2026-12-17] decision | Adoption of existing instruction files proposed

- Proposed ADR-0037 for issues #7 and #8. Five common setups stop `init` in 0.16.0. A prototype that places the owner's text below the kit's text updated from 0.14.0 and 0.15.0 to 0.16.0 without conflicts and kept every rule. Implementation waits for the owner's acceptance.

## [2026-12-17] release | 0.16.0 publication check

- The npm registry lists `latest` 0.16.0 with an SLSA v1 provenance attestation. The package has no dependencies and no install scripts. The registry showed the version about seven minutes after the workflow reported success, so a check right after publication can still return the previous version.
- The npm page of 0.16.0 shows the new README. Its relative links point to GitHub, and the diagram loads.
- `npx agentic-repo-kit@0.16.0 update --yes` merged a customized `AGENTS.md` in a repository initialized with 0.15.0 and moved all 18 version pins. In a Husky 9 repository linked to the gate, the pinned verifier blocked a push without an ADR, and the owner's hooks kept running.

## [2026-12-17] release | 0.16.0

- Accepted ADR-0036 and released the ADR-0034 and ADR-0035 work as 0.16.0 (SemVer minor). The version and changelog went through a pull request, and the tag was created on the merged commit; published via the GitHub release and the Trusted Publishing workflow.
- Pre-publish checks on the packed 0.16.0: a new repository with all 8 adapters and `--enforce ci` is healthy under `doctor --strict`, passes `knowledge lint` and `verify`, and its generated links resolve. `update --yes` merged a customized `AGENTS.md` in a repository initialized with 0.15.0 and moved all 18 version pins. With `core.hooksPath = .husky/_`, `--enforce hooks` left the setting unchanged.

## [2026-12-17] implementation | Existing Git hooks are kept

- Accepted and implemented ADR-0035 for issue #6. `--enforce hooks` never replaces an existing hook setup, and `doctor` and `status` report the hook state.
- Checked with real Git: a Husky 9 repository, a plain hook, a linked worktree, and a repository initialized with 0.15.0, whose hidden hook `doctor` found. Linked to Husky, the gate blocked a push without an ADR, and the owner's hooks kept running. Git LFS was not available for a direct test.

## [2026-12-17] decision | Keep existing Git hooks proposed

- Proposed ADR-0035 for issue #6. Reproductions show that `--enforce hooks` also disables plain hooks in `.git/hooks`, that `update` repeats the replacement, and that `--enforce none` does not restore the previous value.
- A prototype block that runs the gate from the owner's `pre-push` and returns the pushed refs to it worked with a plain hook and with Husky 9. Implementation waits for the owner's acceptance.

## [2026-12-17] implementation | Outcome-first README accepted

- Accepted ADR-0034 and amended PRD-0002. The README opens with the outcome and a real self-annealing case, and reference material lives in `docs/cli.md`, `docs/updating.md`, `docs/enforcement.md`, and `docs/prompts.md`. The npm page shows the change after the next patch release.

## [2026-12-17] decision | Outcome-first README proposed

- Proposed ADR-0034: a shorter README that opens with the outcome and a real self-annealing case, with reference material in four pages under `docs/`. It waits for the owner's acceptance.
- The review compared the README with the code and the published 0.15.0. `init` writes nothing when `AGENTS.md` or `CLAUDE.md` already exists with different content, `--enforce hooks` replaces an existing `core.hooksPath`, and the `--force` help text predates the three-way merge of ADR-0028. The three defects are reported as GitHub issues.

## [2026-11-18] release | 0.15.0 publication check

- The npm registry lists `latest` 0.15.0 with an SLSA v1 provenance attestation, published by the Trusted Publishing workflow from the `v0.15.0` GitHub release. The package has no dependencies and no install scripts.
- Under a pseudo-terminal, `npx agentic-repo-kit@0.15.0 init --yes` showed the wordmark with the version, the plan, and the next steps.
- On a repository initialized with 0.14.0, piped `npx agentic-repo-kit@0.15.0 update --yes` printed plain text without escape codes and exited 0. It moved all 18 version pins in the generated instructions from 0.14.0 to 0.15.0, and `doctor` and `verify` passed.

## [2026-11-18] release | 0.15.0

- Accepted ADR-0033 and released the ADR-0032 branded interactive console as 0.15.0 (SemVer minor), through `npm version minor`, which also syncs `plugin.json`, and the GitHub release that triggers the Trusted Publishing workflow.
- Before publishing, `npm run validate` passed on `main` (145 tests, 31 skills, and the plugin). A repository initialized with the published 0.14.0, with `AGENTS.md` customized, showed the branded plan under a pseudo-terminal. Piped, `update --yes` printed plain text, exited 0, and kept the customization, and `doctor` and `verify` passed.
- A new repository with all 8 adapters and `--enforce ci` is healthy under `doctor` and `doctor --strict` and passes `knowledge lint` and `verify`. A `.DS_Store` that Finder left in the local `plugins/agentic-repo/skills/` was deleted: with the default profile, `init` run from a working tree copies every file in that directory, but npm leaves `.DS_Store` out of the package.

## [2026-11-18] implementation | Branded interactive console

- Accepted and implemented ADR-0032 with the `electric` palette. A new module, `ui.mjs`, with no dependencies, renders the wordmark, plan, prompt, and next steps for `init`, `update`, and help. It is used only when stdout is a TTY, `CI` is unset, `TERM` is not `dumb`, and `--json` is absent.
- With `cli.mjs` and `ui.mjs` applied to a copy of `HEAD`, the plain output of 15 commands matched the previous version byte for byte: stdout, stderr, and exit codes. Under a pseudo-terminal, the expected variant rendered for truecolor, 256 colors, 16 colors, `NO_COLOR`, 50 columns, and `TERM=linux`; `CI` and `TERM=dumb` gave plain output, and `--json` stayed parseable.
- The CLI tests' `run()` helper now yields once before patching stdout. Without it, a test that patched stdout immediately captured the previous test's report, which the runner sends through stdout, and that test went uncounted.

## [2026-11-18] decision | Branded interactive console proposed

- The owner asked for a nicer console during `init` and the npm installation. On npm 11.16.0, a probe package's `postinstall` output was hidden during `npm i` and `npm i -g`, which also warned about its install scripts, and `npx` printed only the binary's output. Proposed ADR-0032: no install-time banner, and a dependency-free branded layout for `init`, `update`, and help that appears only in an interactive terminal, so `--json`, pipes, CI, and agents keep today's output.

## [2026-11-13] operations | History rewritten without co-author trailers

- At the owner's request, `main` and the release tags were rewritten with `git filter-repo` to remove the `Co-authored-by` trailers from 93 commit messages and 9 tag messages. File contents and authors are unchanged. Commits from the first such trailer onward have new hashes, and 10 of the 22 tags moved; the GitHub releases follow their tags. Clones made before the rewrite must be reset to the new `origin/main` and tags.
- The merged pull requests #1–#5 still reference the previous commits, which GitHub keeps read-only. npm provenance for versions published before the rewrite points to those previous hashes.
- `AGENTS.md` now states that commit and tag messages carry no co-author trailers for AI assistants.

## [2026-11-13] release | 0.14.0 publication check

- The npm registry lists `latest` 0.14.0 with an SLSA v1 provenance attestation.
- On a repository initialized with 0.10.1 and customized like the client repository, `npx agentic-repo-kit@0.14.0 update --yes` merged `AGENTS.md` and exited 0. `doctor` then reported `Status: healthy` with the two customized files listed, `doctor --strict` reported them as unhealthy, and `status` showed `Integrity: healthy (2 customized)`.

## [2026-11-13] release | 0.14.0

- Accepted ADR-0031 and released the ADR-0030 `doctor` health change as 0.14.0 (SemVer minor), through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.
- Before publishing, the kit on `main` updated a repository initialized with the published 0.10.1 and customized like the client repository. `doctor` then reported `Status: healthy` with two customized files, and `status` reported `Integrity: healthy (2 customized)`.
- A new repository with all 8 adapters and `--enforce ci` is healthy under `doctor` and `doctor --strict`, passes `knowledge lint` and `verify`, and its generated links resolve.

## [2026-11-13] implementation | Customized kernel files reported, not unhealthy

- Accepted and implemented ADR-0030. `doctor` lists customized kernel files but no longer counts them against `ok`, which now fails only for missing kernel files, unresolved conflict markers, and an unusable lock. Lock entries carrying an older kit version are reported as pending kit changes, and `doctor --strict` keeps the previous rule.
- A repository initialized with 0.10.1 and customized like the client repository reported `Status: healthy` after `update`, with two files labeled customized; `status` showed `Integrity: healthy (2 customized)`.

## [2026-11-13] decision | Customized kernel files reported, not unhealthy, proposed

- Since ADR-0028, customizing kernel files is supported, but `doctor` still reports every customized repository as unhealthy. The client repository showed `divergent: 10` after a successful update. Proposed ADR-0030: customized files stay listed but no longer fail `doctor`, pending kit changes are reported, and `doctor --strict` keeps the old rule.

## [2026-11-13] annealing | Product-gap escalation added to the development contract

- Diagnosis (`Agent Method`): while recovering a client repository, the agent treated a long manual three-way merge as an acceptable fix. It did not report that every user of the published package would repeat that workaround after each update; the owner had to raise it, which led to ADR-0028.
- The agent proposed a minimal `PENDING` diff and Giovanni Fiore approved it ("ok procedi"). The exact diff was applied to `AGENTS.md` as development lifecycle step 8: a manual workaround that every user of the published package would repeat is reported to the owner as a product gap in the same task, with a proposed ADR. Its effect is to be checked on a comparable future task.

## [2026-11-13] release | 0.13.0 publication check

- The npm registry lists `latest` 0.13.0 with an SLSA v1 provenance attestation.
- On a repository initialized with 0.10.1 and customized like the client repository (rules added after an item the kit later rewrote, plus client lines in `.github/copilot-instructions.md`), one `npx agentic-repo-kit@0.13.0 update --yes` downloaded and verified the 0.10.1 base and merged `AGENTS.md`. It kept every customization, pinned 0.13.0, and exited 0; `verify` was compliant.

## [2026-11-13] release | 0.13.0

- Accepted ADR-0029 and released the ADR-0028 automatic three-way merge on update as 0.13.0 (SemVer minor), through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.
- Before publishing, the kit on `main` updated repositories initialized with the published 0.10.1 and 0.7.0 and customized like the client repository, with one `update --yes` each. The bases came from the real registry and were verified and cached. `AGENTS.md` merged, the other customizations were kept, the update exited 0, and `verify` was compliant.
- A new repository with all 8 adapters and `--enforce ci` passes `doctor`, `knowledge lint`, and `verify`, and its generated links resolve.

## [2026-11-13] implementation | Automatic three-way merge on update

- Accepted and implemented ADR-0028. `update` merges customized kernel files against the content the kit wrote, rebuilt from the version in the lock: the package is downloaded from the configured registry, verified against its sha512 integrity, cached, and used only for files that match the lock hashes. Overlapping edits get conflict markers while the rest updates; `doctor`, `verify`, and `status` report unresolved markers.
- The merge orders an insertion next to the other side's change instead of reporting a conflict, so the client repository's `AGENTS.md` case (rules added right after an item the kit rewrote) merges cleanly, where `git merge-file` reports a conflict.
- With the real npm packages, repositories initialized with 0.10.1 and 0.7.0 and customized like the client repository updated with one `update --yes`: `AGENTS.md` merged, the other customizations kept, exit 0, `verify` compliant. Tests serve a previous version from a local registry, including offline, integrity-mismatch, and cache cases.

## [2026-11-13] decision | Automatic three-way merge on update proposed

- The owner pointed out that every npm user who customizes a kernel file hits conflicts at every update. Their only options are `--force`, which discards the changes, or a manual merge like the one a client repository needed that day. Proposed ADR-0028: `update` merges customized kernel files itself and no longer aborts on conflicts.
- A prototype rebuilt the files of 0.10.1 and 0.7.0 from their npm packages and matched the lock hashes for 121 of 121 files, so the base can be rebuilt exactly from the version in the lock. The owner chose that base over a copy stored in the repository, and conflict markers over side files or an aborted update.

## [2026-11-13] release | 0.12.0 publication check

- The npm registry lists `latest` 0.12.0 with an SLSA v1 provenance attestation. The publish workflow succeeded about seven minutes before the registry served the version; querying the version endpoint showed when it was available.
- With `npx agentic-repo-kit@0.12.0`, a repository whose kit files are neither committed nor excluded gets the `doctor` warning, and `exclude` clears it and empties `git status`. A linked worktree that 0.11.0 had initialized with `--git-exclude` and `--enforce hooks` listed 7 kit entries and had no hooks path; one `update` emptied `git status`, set the hooks path that Git reads, and pinned `AGENTS.md` to 0.12.0.

## [2026-11-13] release | 0.12.0

- Accepted ADR-0027 and released the ADR-0026 untracked kernel warning and the worktree-aware Git metadata as 0.12.0 (SemVer minor), through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.
- Before publishing, the kit on `main` ran on a linked worktree that the published 0.11.0 had initialized with `--git-exclude` and `--enforce hooks`: `git status` listed 7 kit entries and Git saw no hooks path. One `update` emptied `git status`, set the hooks path that Git reads, and left `doctor` healthy.
- A new repository with all 8 adapters and `--enforce ci` passes `doctor` and `knowledge lint`. Its generated links resolve. Before the first commit, `doctor` warns about every kit file; after `exclude`, the warning clears and `git status` is empty.
- A Finder `.DS_Store` in a local checkout's `plugins/agentic-repo/skills/` is copied into repositories initialized from that checkout. It is ignored by Git and absent from the npm package, so published versions are unaffected.

## [2026-11-13] implementation | Untracked kernel warning and worktree-aware Git metadata

- Accepted and implemented ADR-0026. `doctor` warns, without failing, about kit files that are on disk, absent from the Git index, and outside the managed exclude block, and `status` shows the count. A new reader parses the index without running Git (versions 2 to 4, SHA-1 and SHA-256); a split or sparse index skips the check.
- The managed exclude block and `core.hooksPath` now go to the common Git directory, so local exclusions and the hook gate work in linked worktrees. Tests cover synthetic indexes and worktree layouts, plus a real Git repository and worktree when `git` is available.
- A pre-release check on a worktree initialized with the published 0.11.0 found that `update` fixed the hooks path but not the exclusions: it looked for the block only where Git reads it. `update` and `exclude` now also recognize a block that an earlier version left in the worktree's own `info/exclude` and move it, while `doctor` still counts only the exclusions Git applies.

## [2026-11-13] decision | Untracked kernel warning and worktree-aware Git metadata proposed

- In a client repository, the kit's files were neither committed nor excluded and showed as untracked, which most likely led to deleting `scaffold.lock`. The owner approved the idea of a warning. Proposed ADR-0026: `doctor` and `status` report kit files that are neither in the Git index nor in the managed exclude block, through a subprocess-free index reader.
- Reproductions in a linked worktree found two silent failures. `--git-exclude` writes the block to the per-worktree `info/exclude` and `--enforce hooks` writes `core.hooksPath` to the per-worktree `config`, but Git reads both from the common directory. ADR-0026 writes them there.

## [2026-11-13] release | 0.11.0 publication check

- The npm registry lists `latest` 0.11.0 with an SLSA v1 provenance attestation. For a few minutes after publication, `npm view` kept answering 0.10.1 from its cache, while the registry document already listed 0.11.0.
- On a repository initialized with 0.6.0 whose `scaffold.lock` and `scaffold.yaml` were removed, `npx agentic-repo-kit@0.11.0 update` points to restoring the lock or to `--adopt`, and `doctor` reports the lock state. `update --adopt --force` pins `AGENTS.md` to 0.11.0 and leaves `doctor` healthy and `verify` compliant.

## [2026-11-13] release | 0.11.0

- Accepted ADR-0025 and released the ADR-0024 lock diagnostics and `update --adopt` as 0.11.0 (SemVer minor) through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.
- Before publishing, the kit on `main` ran on a repository initialized with the published 0.6.0 whose `scaffold.lock` and `scaffold.yaml` were removed. `update` pointed to restoring the lock or to `--adopt`, `update --adopt` reported ten conflicts and wrote nothing, and `update --adopt --force` left `doctor` healthy and `verify` compliant.
- The same day, a client repository recovered without `--adopt`: its kernel came from 0.7.0 and its lock was lost. Rebuilding the 0.7.0 lock left as conflicts only the ten kernel files the owner had customized. A three-way merge (`git merge-file`, base 0.7.0) kept them while applying the kit changes, with one `AGENTS.md` hunk resolved by hand. Its kit files must not be committed, so `exclude` now keeps them out of Git; without that block they showed as untracked, the likely reason the lock was deleted.

## [2026-11-13] implementation | Lock diagnostics and explicit kernel adoption

- Accepted and implemented ADR-0024. `update` and `doctor` tell a missing, unreadable, or invalid `scaffold.lock` apart and name the next step; a kernel without a lock is pointed to restoring it or to `update --adopt` instead of `init`.
- `update --adopt` compares against an empty baseline, so every differing kernel file is a conflict unless `--force` is given. It takes the configuration from the flags, then `scaffold.yaml`, and requires `--runtime` without either.
- The README documents the recovery order: restore the lock, rebuild the original lock with the generating version, or adopt. The kit wiki records that runtime detection is unreliable in an initialized repository.

## [2026-11-13] decision | Recovery for repositories without scaffold.lock proposed

- `update` with 0.10.0 failed in a repository initialized with 0.6.0 whose `scaffold.lock` and `scaffold.yaml` were never committed. The error claimed that the repository was never initialized and pointed to `init`, which aborts on the first divergent file, so the kit offered no recovery path.
- Reproductions found that `update` reports a missing, unreadable, or invalid lock with the same message, and that detection in an initialized repository always selects Antigravity, because the kernel creates its markers (`.agents/agents/`, `.agents/rules/`).
- Rebuilding the generating version's lock in a temporary directory recovered the repository with one conflict, the customized `AGENTS.md`. Proposed ADR-0024: distinct lock diagnostics, an explicit `update --adopt`, and a documented recovery order.

## [2026-11-13] release | 0.10.1 publication check

- npm reports `latest` 0.10.1 with an SLSA v1 provenance attestation. The README in the published tarball and in the registry has no stray quote, states the conditional merge gate, and includes the run-efficiency pillar.
- On a repository initialized with 0.10.0, `npx agentic-repo-kit@0.10.1 update` moves all 8 pinned files to 0.10.1, refreshes the governance wording, and keeps `docs/adr/README.md`; `doctor` reports the repository healthy and `verify` compliant.
- A new 0.10.1 repository with all 8 adapters and `--enforce ci` passes `doctor` and `knowledge lint`.

## [2026-11-13] release | 0.10.1

- Accepted ADR-0023 and released the README and governance wording fixes as 0.10.1 (SemVer patch) through `npm version patch`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.
- Before publishing, `update` from the kit on `main` ran on a repository initialized with the published 0.10.0. It updated `AGENTS.md`, the `govern-development-task` skill, and its decision-gates reference, and kept the user-owned `docs/adr/README.md`; `doctor` reported the repository healthy and `verify` compliant.

## [2026-11-13] lint | knowledge health

- `knowledge lint` reports the wiki healthy, but it checks relative links only in `docs/wiki/`. A manual check of `docs/adr/`, `docs/product/`, and `docs/` found 104 relative links, all resolving. A wrong ADR-0015 link in the draft of ADR-0023 was repaired before the commit.
- Unresolved: links in ADRs and PRDs have no automated check, so a broken one can ship unnoticed. Extending the check changes `knowledge lint` and `verify`, so it needs its own task ADR.

## [2026-11-13] implementation | README clarity and merge-gate wording

- A full review of the README after the 0.8.0–0.10.0 releases found a stray quote in the low-risk `verify` example, which the published 0.9.0 and 0.10.0 READMEs also contain. It also found an overstated guarantee: the merge gate for low-risk reviews exists only with `--enforce ci` and a required check in branch protection.
- Fixed both in the README, the generated governance text, and the kit wiki, as follow-up work within ADR-0019. The README also gained a run-efficiency pillar, low-risk tier prompts, and a fuller generated layout.

## [2026-11-13] release | 0.10.0 publication check

- npm reports `latest` 0.10.0 with an SLSA v1 provenance attestation.
- On a repository initialized with 0.6.0, `npx agentic-repo-kit@0.10.0 update` creates `gate.json` without `lowRisk` and reports the tier as disabled; `update --enable-low-risk` then adds the default policy.
- A repository initialized with 0.9.0 keeps its tier, which `update` reports as enabled. A new 0.10.0 repository gets the default policy, and `doctor` reports it healthy.

## [2026-11-13] release | 0.10.0

- Accepted ADR-0022 and released the ADR-0021 opt-in, together with the fix for the 0.9.0 gap, as 0.10.0 (SemVer minor) through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.

## [2026-11-13] implementation | Explicit low-risk tier opt-in for existing repositories

- Implemented ADR-0021. `update --enable-low-risk` adds the default policy to `gate.json`: it keeps the other keys, never overwrites an existing `lowRisk` section, refuses invalid JSON, and honors `--dry-run`. The update plan reports the tier state.
- Fixed the 0.9.0 gap: a `gate.json` created by `update` no longer includes `lowRisk` without the flag. Six regression tests fail on the previous code.

## [2026-11-13] decision | Low-risk tier opt-in for existing repositories proposed

- The owner asked how existing repositories could adopt the low-risk tier automatically. Proposed ADR-0021: `update --enable-low-risk` adds the default policy as an explicit, scriptable opt-in, and `update` never enables the tier without it.
- A reproduction found that `update` with 0.9.0 creates a missing `gate.json` with `lowRisk` in repositories that predate 0.7.0, which enables the tier without opt-in. ADR-0021 fixes this.

## [2026-11-13] release | 0.9.0 publication check

- npm reports `latest` 0.9.0 with an SLSA v1 provenance attestation. A repository initialized with `npx agentic-repo-kit@0.9.0` pins 0.9.0 in its pre-push hook and in `AGENTS.md`, and ships the `lowRisk` policy (5 files, 200 lines, five excluded categories).
- The generated pre-push hook ran the pinned verifier with per-path `--lines` on a low-risk tier task and reported it compliant. With `--require-reviews` the task was blocked as waiting for human review until `adr review` recorded the approval, after which it passed.

## [2026-11-13] release | 0.9.0

- Accepted ADR-0020 and released the ADR-0019 low-risk tier as 0.9.0 (SemVer minor) through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.

## [2026-11-13] implementation | Low-risk ADR tier with per-task review

- Implemented ADR-0019 (from PRD-0007):
  - a human-owned `lowRisk` policy in `gate.json`;
  - `adr new --tier low-risk`, which accepts the ADR with a pending review;
  - `adr review`, which records the human's own words naming the task;
  - `verify` eligibility checks (files, numstat-based `--lines` excluding documentation, tests with code, excluded paths) and `--require-reviews`;
  - pending reviews in `status`;
  - projections that pass line counts and require reviews in CI for the default branch only.
- A regression test covers each deterministic PRD-0007 acceptance criterion. The behavioral rules (vague replies, approvals from tool output) live in the generated governance text, and `adr review` requires an explicit reviewer and quote.

## [2026-11-13] decision | PRD-0007 approved and ADR-0019 accepted

- Giovanni Fiore approved PRD-0007 and accepted ADR-0019 ("approvo entrambi"). This resolves the fast-lane open question with a low-risk ADR tier: tasks enter it automatically within human-defined thresholds, every tier ADR gets a per-task review, and CI blocks merges to the default branch until that review is done.

## [2026-11-13] decision | Fast-lane PRD completed and ADR-0019 proposed

- Giovanni Fiore settled the remaining PRD-0007 questions: tasks enter the tier automatically, the thresholds are at most 5 changed files and 200 changed lines with tests whenever code changes, CI blocks merges to the default branch while a review is pending, and a rejected review reverts the change by default. The PRD has no open questions left and stays `Draft` until approved.
- Proposed ADR-0019 for the implementation: a `lowRisk` policy in `gate.json`, `adr new --tier low-risk`, `verify` eligibility and review checks (`--lines`, `--require-reviews`), a pending-review section in `status`, and line counts in the projections. Nothing is implemented until the PRD is approved and the ADR accepted.

## [2026-11-13] decision | Fast-lane PRD discovery answered

- Giovanni Fiore answered the PRD-0007 discovery questions. The main problem is the per-task ADR stop, and the chosen mechanism is a low-risk tier that accepts the ADR within human-defined thresholds, followed by a review. Each review covers only the task it names, any explicit approval naming the task counts, and every proposed exclusion and metric was kept.
- The draft now replaces its assumptions with these answers and keeps four open questions: automatic entry or opt-in, threshold values, blocking merges while a review is pending, and how a rejected review is handled. PRD-0007 stays `Draft` until approved.

## [2026-11-13] release | 0.8.1 publication check

- npm reports `latest` 0.8.1 with an SLSA v1 provenance attestation. A repository initialized with `npx agentic-repo-kit@0.8.1` pins `npx --yes agentic-repo-kit@0.8.1` in `AGENTS.md` and in its pre-push hook.
- With a simulated stale global 0.6.0, the pinned `status` instruction runs 0.8.1 while the old unpinned form still fails. `verify` accepts a CRLF ADR whose status carries a trailing YAML comment.

## [2026-11-13] release | 0.8.1

- Accepted ADR-0018 and released the ADR-0017 work as 0.8.1 (SemVer patch) through `npm version patch`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.

## [2026-11-13] implementation | Version-pinned projected invocation and tolerant frontmatter parsing

- Accepted ADR-0017 to resolve the open question from the 0.8.0 publication check. Generation now pins every CLI invocation in kernel-owned files to the generating version (`npx --yes agentic-repo-kit@<version>`), as hooks and CI already do. Projected content drops the global alias, and the user-owned ADR README names commands instead of invoking them.
- `verify` reads ADR status in CRLF checkouts, and `knowledge lint`, `verify`, and `status` share a YAML-aware scalar helper, so trailing comments no longer cause false gate failures.

## [2026-11-13] release | 0.8.0 publication check

- npm reports `latest` 0.8.0 with an SLSA v1 provenance attestation. With an empty npm cache, `npx agentic-repo-kit@0.8.0` initializes a repository whose pre-push hook pins `agentic-repo-kit@0.8.0`, and its `doctor`, `knowledge lint`, `status`, and `verify --adr` checks pass.
- Unpinned `npx agentic-repo-kit status` runs a globally installed copy when one exists, so a stale global install shadows the release; logged as an open question about pinning projected instructions.

## [2026-11-13] release | 0.8.0

- Accepted ADR-0016 and released the ADR-0015 work as 0.8.0 (SemVer minor) through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and the Trusted Publishing workflow.

## [2026-11-13] decision | Fast-lane task approval PRD drafted

- Drafted PRD-0007 (`Draft`) for the question that ADR-0015 deferred: letting a human pre-approve a task ADR in the request so that small tasks skip the approval stop. The discovery questions went unanswered, so the mechanism, problem focus, and metric use the offered defaults and are marked `[ASSUMPTION]`. Nothing is authorized until the owner approves.

## [2026-11-13] implementation | Run-efficiency hardening of the generated kernel

- A review of GitHub `main` at `4ec33cd` measured CLI commands at 40–130 ms and found that run time goes to model turns, human round trips, lint repair loops, and context loading. Accepted ADR-0015 to remove the kernel causes without weakening any gate; it supersedes the unpublished local ADR-0013/ADR-0014 commits (`296caa1`, `0b73ffd`).
- `verify` now enforces every `knowledge lint` category and reports duplicate ADR numbers, and an ambiguous `--adr` reference never satisfies the gate. `knowledge lint` ignores fenced code blocks and accepts CRLF log entries.
- Added the read-only `status` digest (about 0.4 KB for a fresh generated repository, about 2 KB for this one). The generated `AGENTS.md` starts each session with it and loads lifecycle skills only when their trigger matches.
- Projected content uses `npx agentic-repo-kit <command>`; the wiki page and ADR templates, the curation skill's frontmatter example, the annealing vocabulary, the lint workflow, and the log tags are now consistent, with regression tests for each.

## [2026-11-03] release | 0.7.0

- Accepted ADR-0014 and released the ADR-0013 work as 0.7.0 (SemVer minor) through `npm version minor`, which also syncs `plugin.json`; published via the GitHub release and Trusted Publishing workflow.

## [2026-11-03] implementation | Lock-aware update and governance gate hardening

- A repository review reproduced silent overwrites by `update` (user-edited `AGENTS.md`/`CLAUDE.md`, and pre-existing files in never-initialized repositories), `--git-exclude` leaking `.claude/`, `.codex/`, `.gemini/`, `.cursor/`, and `opencode.json`, and the ADR gate firing on kit-managed adapter files. The owner instructed fixing every finding; recorded as Accepted ADR-0013.
- `update` now classifies files against `scaffold.lock` (conflicts abort unless `--force`), requires a lock, and removes unmodified orphans; git excludes derive from the lock; `verify` exempts managed files and accepts `--adr` references; hook/CI projections pin `agentic-repo-kit@<version>`, extract `ADR-NNNN` from commits, and diff new branches against the merge-base.
- Added a human-owned `docs/adr/gate.json` with `exempt` globs and a lightweight routine tier (`ADR: routine` commit line, in-scope paths only, log entry required) so trivial work no longer needs an ADR.
- Retired the overlapping `security-reviewer` and `qa-test-engineer` roles in favour of `security-auditor`/`test-engineer` with kernel handoffs, and drew an explicit before/after-implementation boundary between `software-architect` and `code-reviewer`; added `--profile core|full`; `validate:plugin` now catches plugin/blueprint drift and plugin/package version skew (fixed `plugin.json` 0.4.0 → 0.6.0, synced by the npm `version` script); fixed README anchors and the Cursor adapter path.
- `npm run validate` is green (75 tests), skills (31) and plugin validation pass; a clean eight-adapter init reports healthy `doctor` and `knowledge lint`.

## [2026-09-04] implementation | Mandatory per-page wiki frontmatter

- Accepted ADR-0012 and made YAML frontmatter mandatory on every `docs/wiki/` page: required `type`/`title`/`created`/`updated` keys, a non-empty `sources:` list on fact-bearing pages, and optional `tags`/`aliases`. Broadened the `type` enum during acceptance to add `log` and `questions` so the four foundation pages are covered.
- Extended `knowledge lint` with a dependency-free frontmatter validator (`frontmatterIssues`), added frontmatter to the blueprint templates and the kit's eight wiki pages, and updated the `curate-project-knowledge` skill. `npm run validate` is green (59 tests), skills (31) and plugin validation pass, and clean multi-adapter init reports healthy `doctor` and `knowledge lint`.

## [2026-09-04] implementation | Wiki taxonomy and curation hardening

- Accepted ADR-0011 and hardened the canonical LLM Wiki pattern: three-layer contract with immutable `docs/raw/`, optional `sources/`/`entities/`/`concepts/` taxonomy (relative links only), contradictions and log-entry formats, query-to-concept promotion, and house-style guardrails in the `curate-project-knowledge` skill.
- Extended `knowledge lint` additively with orphan-page, uncovered-raw-source, and malformed-log-entry checks; `npm run validate` stays green (57 tests), skills (31) and plugin validation pass, and a clean multi-adapter init reports healthy `doctor` and `knowledge lint`.
- Proposed ADR-0012 (mandatory per-page YAML frontmatter) as the deferred follow-up; implementation blocked until human acceptance.

## [2026-09-04] implementation | Release scope note and Actions currency follow-up

- Accepted ADR-0010: documented in `docs/releasing.md` that releases touching `.github/workflows/**` need a `workflow`-scoped token (or `gh` as credential helper), and bumped `actions/upload-artifact@v4 → @v5` in the `ci-cd-and-automation` skill example.
- Completes the Node 24 Actions currency pass started in ADR-0009; docs/skill-only, `npm run validate` stays green.

## [2026-09-04] implementation | GitHub Actions Node 24 runtime currency

- Accepted ADR-0009 and bumped `actions/checkout` and `actions/setup-node` from `@v4` to `@v5` (first major on Node 24) in the repository workflows, the canonical governance generator (`plan.mjs`), and the `ci-cd-and-automation` skill examples.
- Dogfooded the projection: an `--enforce ci` init renders `governance.yml` with `@v5`; `npm run validate` stays green (55 tests).
- Scoped to `checkout`/`setup-node`; `upload-artifact@v4` in a skill example left for a future currency pass.

## [2026-08-31] decision | Initial product and architecture baseline

- Accepted PRD-0001 for a model-agnostic, multi-runtime repository kernel.
- Accepted ADR-0001 for hybrid distribution and selective generated adapters.
- Began the v0.1 vertical slice with CLI auto-detection and a skills-only Codex plugin.
- Added conflict-safe, idempotent initialization and a manifest-based `doctor` command.
- Verified ten automated tests, four skills, the plugin manifest, package contents, syntax, and an eight-adapter smoke installation.

## [2026-08-31] implementation | Complete governed kernel

- Replaced the thin spike with the full knowledge, decision, and self-annealing workflows.
- Pinned and imported the official GitHub ADR/PRD skills and the complete Addy Osmani lifecycle pack.
- Added canonical specialist agents plus generated runtime-native wrappers.
- Added operational ADR, PRD, annealing-proposal, and knowledge-lint CLI commands.

## [2026-08-31] decision | GitHub publication proposed

- Proposed ADR-0002 for a private `gfiore88/agentic-repo-kit` repository, initial Git history, and README rewrite.
- No remote repository or implementation changes were made pending human acceptance.

## [2026-08-31] decision | GitHub publication accepted

- Giovanni Fiore explicitly accepted ADR-0002.
- Authorized creation of private repository `gfiore88/agentic-repo-kit`, initialization of `main`, README implementation, and initial push.

## [2026-08-31] decision | npm release path accepted

- Accepted ADR-0003: MIT licensing, public unscoped package `agentic-repo-kit`, manual first publication, and GitHub Trusted Publishing for later releases.
- Giovanni Fiore authenticated the verified npm account `gfiore88` and authorized the first publication.

## [2026-08-31] release | npm package 0.1.0 published

- Published the public package `agentic-repo-kit@0.1.0` to the npm registry.
- Kept the GitHub release workflow idempotent by skipping versions already present in the registry.
- Verified the release from registry metadata and a clean `npx` installation before tagging the source revision.

## [2026-08-31] operations | npm Trusted Publishing activated

- Connected `gfiore88/agentic-repo-kit` to npm through GitHub Actions OIDC.
- Authorized `publish.yml` for `npm publish` without a long-lived npm token.
- Human-controlled npm two-factor authentication protected the connection setup.

## [2026-08-31] decision | Developer branding and showcase accepted

- Accepted PRD-0002 for a developer tooling showcase, visual diagrams, and npm search discovery.
- Accepted ADR-0004 for the README redesign, package metadata keywords, and 0.1.1 patch release.

## [2026-08-31] release | npm package 0.1.1 published

- Published `agentic-repo-kit@0.1.1` to npm via GitHub Actions OIDC Trusted Publishing.
- Live package page now displays the developer tooling showcase README and updated keywords.

## [2026-08-31] decision | Local Git exclude governance accepted

- Accepted PRD-0003 for zero-footprint local exclusions via `.git/info/exclude` in restricted/enterprise repositories.
- Accepted ADR-0005 for the CLI `--git-exclude` flag, standalone `exclude` command, and idempotent marker blocks.

## [2026-08-31] release | npm package 0.2.0 published

- Published `agentic-repo-kit@0.2.0` to npm via GitHub Actions OIDC Trusted Publishing.
- Added `--git-exclude` initialization flag and standalone `agentic-repo exclude` command.

## [2026-08-31] release | npm package 0.2.1 published

- Published `agentic-repo-kit@0.2.1` to npm via GitHub Actions OIDC Trusted Publishing.
- Added `THIRD_PARTY_NOTICES.md` to default local Git exclusions so no scaffolding files remain untracked.

## [2026-09-02] decision | Mandatory annealing closure and page provenance accepted

- Accepted PRD-0004 for mandatory end-of-task annealing diagnosis and page-level source provenance inheritance.
- Accepted ADR-0006 for automatic ADR task closure sections and `knowledge lint` header source parsing.

## [2026-09-02] release | npm package 0.3.0 published

- Published `agentic-repo-kit@0.3.0` to npm via GitHub Actions OIDC Trusted Publishing.
- Mandated visible `### 🔬 End-of-Task Annealing Diagnosis` block on task completion and enabled page-level provenance inheritance in `knowledge lint`.

## [2026-09-02] release | npm package 0.3.1 published

- Published `agentic-repo-kit@0.3.1` to npm via GitHub Actions OIDC Trusted Publishing.
- Fixed ASCII/Unicode box-drawing alignment in README.md architecture diagram across all markdown renderers.

## [2026-09-02] decision | Kernel update command accepted

- Accepted PRD-0005 for `agentic-repo update` upgrading kernel rules and skills while strictly preserving user project documentation.
- Accepted ADR-0007 for user-owned paths isolation, infrastructure overwrites, and automated lockfile/exclude sync.

## [2026-09-02] release | npm package 0.4.0 published

- Published `agentic-repo-kit@0.4.0` to npm via GitHub Actions OIDC Trusted Publishing.
- Added `agentic-repo update` (and alias `upgrade`) command to safely upgrade kernel rules, skills, and adapters with zero loss to user-owned documentation.

## [2026-09-04] decision | Governance verification and enforcement adapters accepted

- Accepted PRD-0006 and ADR-0008 for a canonical deterministic `agentic-repo verify` command with opt-in enforcement projections.
- Confirmed the first slice order: the pure `verify` engine plus the CI-gate adapter, with the local hook installer deferred to a later slice.

## [2026-09-04] implementation | Governance verification command and CI-gate adapter

- Added the subprocess-free `verify` engine running knowledge lint, ADR frontmatter integrity, and an ADR gate that requires an `Accepted` ADR in supplied source changes.
- Added the `--enforce ci|hooks|none` axis (default `none`), persisting the mode in `scaffold.yaml` and `scaffold.lock` so `update` maintains it.
- Projected an opt-in `.github/workflows/governance.yml` that computes the diff and delegates the decision to `verify`; `hooks` is rejected honestly until its slice ships.

## [2026-09-04] implementation | Local git-hook enforcement installer

- Completed ADR-0008 with the `--enforce hooks` projection: a policy-free `.agents/hooks/pre-push` hook that delegates to `verify`.
- Installer sets `core.hooksPath` by editing `.git/config` directly, keeping the kit subprocess-free, and marks the hook executable.
- Switching enforcement away from `hooks` resets `core.hooksPath` only when it still points at the managed directory; combined with `--git-exclude` the gate stays invisible to a client's tracked repository.










