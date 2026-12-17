# Changelog

All notable changes to Agentic Repository Kit are documented here.

The project follows [Semantic Versioning](https://semver.org/).

## [0.20.0] - 2026-12-17

Fewer files to merge by hand after `update`. Decision recorded in `ADR-0044`; release recorded in `ADR-0045`.

### Changed

- A `scaffold.lock` written before 0.7.0 records no kit version. `update` now finds the base of each customized file by trying the versions published before 0.7.0, newest first, and uses a file only when it matches the hash in the lock. Earlier versions kept those files and applied no kit change.
- `update` moves the version pins that the kit wrote, in your files too, before it merges. A line that you edited no longer conflicts at every release only because its pin changed. Pins to other versions stay as they are.

### Fixed

- Generated files end with one newline. Thirty files ended with an extra blank line, which markdownlint reports as MD012. Customized files do not change for this reason.

## [0.19.0] - 2026-12-17

`update` respects an `AGENTS.md` that you rewrote, and `verify` no longer accepts a deleted wiki. Decisions recorded in `ADR-0041` and `ADR-0043`; release recorded in `ADR-0042`.

### Changed

- A kernel file that keeps less than 20% of the kit's lines is treated as your own document. `update` leaves it unchanged, writes no conflict markers, and lists what the kit changed, by section. Each change is listed once. `update --json` gains `rewritten`.
- `verify` is stricter: with `scaffold.lock` present, it fails when the knowledge base cannot be checked. A project that commits the lock but removed the wiki, or keeps it out of Git, must restore `docs/wiki/index.md` with `update` or exclude all the kit's files.

### Fixed

- `update` no longer places the kit's changes next to unrelated blank lines. In a rewritten file, a kit paragraph could be inserted outside the conflict markers, where `doctor` and `verify` do not report it. If you resolved conflict markers in a rewritten `AGENTS.md` after an update with 0.13.0 to 0.18.0, look for a kit paragraph in an unrelated section. After an update to 0.18.0, it usually starts with "The block disappears with the chat".
- The CI gate and the pre-push hook no longer pass a change that deletes `docs/wiki/index.md`. `verify` ignored every error of the knowledge lint.

## [0.18.0] - 2026-12-17

Lessons from finished tasks no longer disappear with the chat. Decision recorded in `ADR-0039`; release recorded in `ADR-0040`.

### Added

- Agents keep a diagnosis that matters as a `friction` entry in `docs/wiki/log.md`, with the instruction that was involved.
- `status` shows the friction entries since the last instruction review and names the instructions that appear more than once. It suggests a review when one is repeated, or after 10 entries. `status --json` gains `friction`.
- The annealing process describes the instruction review, which can also propose to merge or remove instructions.

### Changed

- For a generalizable method problem, agents create the `PENDING` proposal in the same task instead of offering it in the chat. A person still approves it.
- When an existing instruction seems to cover a problem, agents search the log first. A second case leads to a proposal to revise the instruction.

## [0.17.0] - 2026-12-17

`init` works in repositories that already have instructions for coding agents. Decision recorded in `ADR-0037`; release recorded in `ADR-0038`.

### Added

- `init` can adopt an existing `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, or `.github/copilot-instructions.md` ([#7](https://github.com/gfiore88/agentic-repo-kit/issues/7)). It shows what would happen to each file and asks for a separate confirmation. Your text stays unchanged below the kit's, and `update` merges later versions.
- `--keep-instructions` gives the same consent in non-interactive runs. `--yes` alone still writes nothing when files conflict.
- `init --json` gains `adoption`.

### Fixed

- The conflict message says what to do next for each file.
- A broken symbolic link or a folder in the place of a kit file is reported as a conflict before anything is written.
- The `--force` help text describes the merge that `update` has done by default since 0.13.0 ([#8](https://github.com/gfiore88/agentic-repo-kit/issues/8)).

## [0.16.0] - 2026-12-17

`--enforce hooks` keeps the Git hooks you already have, and the README is easier to start from. Decisions recorded in `ADR-0034` and `ADR-0035`; release recorded in `ADR-0036`.

### Fixed

- `--enforce hooks` no longer disables existing Git hooks ([#6](https://github.com/gfiore88/agentic-repo-kit/issues/6)). Earlier versions replaced `core.hooksPath`, which stopped the hooks managed by tools such as Husky and those in `.git/hooks`. `init` and `update` now leave the Git configuration unchanged in those repositories and print a block that runs the governance gate from your `pre-push` hook.

### Added

- `doctor` and `status` report the governance hook as `active`, `linked`, `inactive`, or `shadowing`. `doctor --json` gains `hooks`, `status --json` gains `kernel.hooks`, and the `init` and `update` JSON plans gain `hooks`.

### Upgrade notes

- If you used `--enforce hooks` with an earlier version, run `doctor`. `shadowing` means that your hooks in `.git/hooks` do not run, and `doctor` prints how to restore them. A replaced `core.hooksPath` value cannot be detected: if you use Husky, run `npm install` or `npx husky` again.
- With `--enforce hooks`, `init` and `update` exit with status 1 until an existing hook setup is linked to the gate.

### Changed

- The README opens with what the kit does and a real self-annealing case. It also says when not to use the kit, how to adopt it in a repository that already has an `AGENTS.md` or `CLAUDE.md`, and what enforcement can and cannot check.
- Reference material moved from the README to `docs/cli.md`, `docs/updating.md`, `docs/enforcement.md`, and `docs/prompts.md`.
- The package description matches the new README.

## [0.15.0] - 2026-11-18

A branded console for the commands that people run by hand. Decisions recorded in `ADR-0032`; release recorded in `ADR-0033`.

### Added

- In an interactive terminal, `init`, `update` (and `upgrade`), and `--help` open with the kit's wordmark, painted from amber to rose where the terminal supports it. The plan is shown as aligned fields, with counts and files colored by meaning, and a successful `init` ends with the next steps: `doctor`, `status`, and starting your coding agent.
- Colors follow the terminal: truecolor, 256 colors, 16 colors, or none. `NO_COLOR`, `NODE_DISABLE_COLORS`, `FORCE_COLOR`, and `TERM=dumb` are honored. Narrow terminals get a text header, and terminals without Unicode also get ASCII symbols.

### Upgrade notes

- Nothing to change. Pipes, CI (`CI` set), `TERM=dumb`, `--json`, and every other command keep the previous plain output byte for byte, with the same prompts and exit codes. Agent runtimes that run `init` or `update` in a terminal see the branded layout; `--json`, `TERM=dumb`, or `CI=1` keep plain text.
- The package still has no dependencies and no install scripts, so `npm install` stays silent.

## [0.14.0] - 2026-11-13

Customized kernel files no longer make the repository look broken. Decisions recorded in `ADR-0030`; release recorded in `ADR-0031`.

### Changed

- `doctor` no longer reports a repository as unhealthy because you customized kernel files, now that `update` merges them (ADR-0028). It still lists them, labeled `customized`. `divergent` keeps its name in `--json`, and the summary line is unchanged. `ok` fails only for missing kernel files, unresolved conflict markers, and an unusable lock. `status` reports `Integrity: healthy (N customized)`.

### Added

- `doctor --strict` keeps the previous rule for teams that forbid customizing the kernel: any customized kernel file is unhealthy.
- `doctor` and `status` report pending kit changes: files that `update` kept unchanged because it could not rebuild their base, for example offline. The next step is to run `update` when the npm registry is reachable. `doctor --json` gains `pending`.

### Upgrade notes

- Scripts that relied on `doctor` failing on customized kernel files must add `--strict`.

## [0.13.0] - 2026-11-13

Customized kernel files no longer block updates: `update` merges your changes with the kit's. Decisions recorded in `ADR-0028`; release recorded in `ADR-0029`.

### Changed

- `update` merges each kernel file you customized (for example project rules in `AGENTS.md`, a tuned agent, or your own lines in `.github/copilot-instructions.md`) with the kit's changes, instead of stopping the whole update.
  - The merge is a three-way merge against the content the kit originally wrote. `update` rebuilds that content from the version recorded in `scaffold.lock`: it downloads that version from your configured npm registry (`npm_config_registry`), checks it against the registry's integrity hash, caches it, and uses a file only when it matches the hash in the lock. When the lock records the running version, nothing is downloaded.
  - When your edits and the kit's touch the same lines, the file gets conflict markers (`<<<<<<< yours` … `>>>>>>> agentic-repo-kit <version>`). Every other file is still updated, and `update` lists the file and exits with status 1.
  - Offline, or when the base cannot be verified, your file is kept unchanged and listed. Its lock entry keeps the earlier version, so a later `update` merges it.
  - `--force` still takes the kit's version. `--adopt` keeps its behavior, because a repository without a lock records no version to rebuild.
  - In `--json`, the update plan gains `merged`, `conflicted`, `kept` (with the reason), and `retained` (your changes, nothing to merge).

### Added

- `doctor` reports kernel files that contain unresolved conflict markers from `update` as unhealthy, `verify` fails on them (so hooks and CI stop the commit), and `status` shows the count.

### Upgrade notes

- Repositories initialized with 0.7.0 or later benefit at their next `update`; the first one downloads the version recorded in the lock (a few hundred KB) into the user cache directory (`$XDG_CACHE_HOME`, `~/.cache`, or `%LOCALAPPDATA%`, overridable with `AGENTIC_REPO_KIT_CACHE`).
- Repositories initialized before 0.7.0 record no version in their lock, so their customized files are kept and listed; rebuild the original lock as the README describes, or use `--force` after backing up your changes.

## [0.12.0] - 2026-11-13

Kit files can no longer sit unnoticed outside Git, and local exclusions and the hook gate work in linked worktrees. Decisions recorded in `ADR-0026`; release recorded in `ADR-0027`.

### Added

- `doctor` warns about kit files that are neither committed nor excluded. It lists the ones that exist on disk, are absent from the Git index, and are outside the managed exclude block, then gives the next step: commit them, or run `exclude` when they must stay out of Git, as in a client repository. The warning does not make the kernel unhealthy, and `status` shows the count. Untracked kit files tend to be deleted to clean `git status`, which loses `scaffold.lock`, or committed by mistake.
  - `doctor --json` gains `untracked` and `trackingChecked`.
  - The CLI still runs no subprocess: it reads the Git index directly (versions 2 to 4, SHA-1 and SHA-256). With a split or sparse index, the check is skipped and reported as not performed.

### Fixed

- In a linked worktree (`git worktree add`), `--git-exclude` and `exclude` wrote the managed block to the per-worktree `info/exclude`, and `--enforce hooks` wrote `core.hooksPath` to the per-worktree `config`. Git reads neither, so the kit files stayed visible and the pre-push gate never ran, although the CLI reported success. Both now go to the shared Git directory.

### Upgrade notes

- In a linked worktree, run `npx agentic-repo-kit update` once. It moves the exclusions that earlier versions left in the worktree's own `info/exclude` to the shared Git directory, and rewrites the hooks path there. `exclude` moves the exclusions too, and `exclude --list` reports a block left behind.
- Only the managed exclude block counts as an exclusion. If you ignore kit files with your own `.gitignore` rules, `doctor` still reports them; run `exclude` to clear the warning.

## [0.11.0] - 2026-11-13

A repository that lost its `scaffold.lock` can be updated again, and every lock error names its cause. Decisions recorded in `ADR-0024`; release recorded in `ADR-0025`.

### Added

- `update --adopt` updates a repository that has the kernel but no `scaffold.lock`:
  - Without a lock the kit cannot tell its older files from your edits, so every kernel file that differs from this version is a conflict, and nothing is written until you re-run with `--force`.
  - User-owned documentation is preserved, and the update writes a new `scaffold.lock` and `scaffold.yaml`.
  - The runtimes, enforcement, and profile come from the flags, then from `scaffold.yaml`. Without either, `--runtime <ids|none>` is required, because auto-detection mistakes the kernel's own `.agents/` folders for Antigravity.
  - `--adopt` never replaces an existing lock.

### Fixed

- `update` reported every unusable lock as "not found" and claimed that the repository was never initialized. It now tells a missing lock apart from an unreadable one and from invalid content (for example merge-conflict markers). A repository with kernel files but no lock is pointed to restoring the lock or to `update --adopt`, instead of `init`, which stops on the first file that differs.
- `doctor` reports the same lock state and the next step (`lockState` and `hint` in `--json`). An unreadable or invalid lock is no longer listed under `missing`, and a lock that is valid JSON but not an object (for example `[]`), which `doctor` reported as healthy, is now invalid.

### Upgrade notes

- Commit `scaffold.lock` and `scaffold.yaml`, or keep the local copies with `--git-exclude`. If the lock is gone, follow the recovery order in the README: restore it, rebuild the original lock with the generating version, or run `update --adopt`.

## [0.10.1] - 2026-11-13

Documentation accuracy for the low-risk tier and the run-efficiency features. Follow-up to `ADR-0015`, `ADR-0017`, `ADR-0019`, and `ADR-0021`; release recorded in `ADR-0023`.

### Fixed

- The README's low-risk `verify` example ended with a stray quote.
- The README and the generated governance text (`AGENTS.md`, `govern-development-task`, the decision gates, and the ADR README) no longer claim that CI always blocks unreviewed merges. That merge gate needs `--enforce ci` and a required check in branch protection; without CI enforcement the review is a convention. Existing repositories receive the corrected text through `update`, except in `docs/adr/README.md`, which they own; correct that sentence by hand.

### Changed

- The README explains the run-efficiency features in a new "Fast, Predictable Agent Runs" pillar and adds example prompts for the low-risk tier and its review. The generated layout now shows `gate.json`, the templates, the pre-push hook, and the governance workflow.

## [0.10.0] - 2026-11-13

Existing repositories can opt in to the low-risk tier with one command, and `update` never enables the tier on its own. Decisions recorded in `ADR-0021`; release recorded in `ADR-0022`.

### Added

- `update --enable-low-risk` adds the default `lowRisk` policy to `docs/adr/gate.json` as part of the confirmed update plan, and honors `--dry-run`. It keeps your other keys, never overwrites an existing `lowRisk` section, and refuses to write anything when the file is not valid JSON. The update plan always reports whether the tier is enabled.

### Fixed

- In 0.9.0, `update` enabled the low-risk tier without opt-in when it created a missing `gate.json` in repositories initialized before 0.7.0. The file is now created without `lowRisk` unless `--enable-low-risk` is given.
- The `update` error for repositories without `scaffold.lock` now points to `npx agentic-repo-kit init`.

### Upgrade notes

- If you updated a repository initialized before 0.7.0 with 0.9.0, check `docs/adr/gate.json`. Remove the `lowRisk` section unless you want the tier enabled.

## [0.9.0] - 2026-11-13

Small, low-risk tasks no longer stop for ADR approval: a human-owned policy accepts them, and every one gets a human review before it merges. Decisions recorded in `PRD-0007` and `ADR-0019`; release recorded in `ADR-0020`.

### Added

- Low-risk ADR tier. A `lowRisk` section in `docs/adr/gate.json` sets the thresholds and the exclusions:
  - by default at most 5 changed source files and 200 changed lines (documentation excluded), with tests whenever code changes;
  - path globs for the excluded categories `security`, `dependencies`, `publicApi`, `migrations`, and `governance`.

  A malformed policy is reported and disables the tier.
- `adr new --tier low-risk` creates an ADR accepted by the tier, with a pending review and an eligibility section.
- `adr review --adr <id> --decision approved|rejected --by <name> --quote <text>` records the human review. A rejection also rejects the ADR.
- `verify --lines <n|count:path,...>` checks tier eligibility, and `verify --require-reviews` blocks tier ADRs whose review is pending, rejected, or incomplete.
- `status` lists low-risk ADRs that are waiting for review.

### Changed

- Generated hooks and CI pass per-path line counts from `git diff --numstat`, and use `--no-renames` for the changed paths.
- The CI projection adds `--require-reviews` for pull requests into, and pushes to, the default branch. The pre-push hook never does, so local work does not stop.

### Upgrade notes

- `docs/adr/gate.json` is user-owned, so existing repositories adopt the tier only by adding the `lowRisk` section from the blueprint. Run `update` to refresh the hook and CI projections, and make the governance check required in branch protection so that merges wait for reviews.

## [0.8.1] - 2026-11-13

Generated instructions now run the kit version that produced them, and frontmatter parsing tolerates CRLF line endings and YAML comments. Decisions recorded in `ADR-0017`; release recorded in `ADR-0018`.

### Fixed

- Generated instructions no longer run a stale global install. Every CLI invocation in kernel-owned generated files is pinned to the generating kit version (`npx --yes agentic-repo-kit@<version> <command>`), like the hooks and CI, and `update` refreshes the pin. Before, the unpinned `npx` could run an old global copy without the `status` command.
- `verify` reads ADR status in CRLF checkouts, where it used to report every ADR as having a missing or invalid status.
- `knowledge lint`, `verify`, and `status` read frontmatter values that carry a trailing YAML comment, such as `type: concept  # note` or `status: "Accepted"  # note`. `sources: # none` no longer counts as a source.

### Changed

- Generated content no longer suggests the bare `agentic-repo` alias, and `docs/adr/README.md` names commands instead of invoking them. Existing copies of that README are user-owned and keep their text.

## [0.8.0] - 2026-11-13

Faster, more reliable agent runs: fewer lint repair loops, session context from a single command, and consistent directives. Decisions recorded in `ADR-0015`; release recorded in `ADR-0016`.

### Added

- `status` (`npx agentic-repo-kit status [--json] [--limit <n>]`): a read-only digest of kernel version, profile, enforcement, adapters, and integrity; knowledge health; every ADR and PRD with its status, open records first; pending annealing proposals; ADR number collisions; and the latest log entries. The generated `AGENTS.md` starts each session with it.
- `verify` reports ADR numbers used by more than one file, for example after merging parallel branches. An `--adr` reference to a duplicated number is ambiguous and never satisfies the gate.

### Fixed

- `knowledge lint` ignores links and `[FACT]` markers inside fenced code blocks, and accepts well-formed log entries in CRLF checkouts.
- The wiki page template now carries the ADR-0012 frontmatter and no longer links to `../wiki/index.md`, which broke in subfolders. A page created from it passes `knowledge lint`, and so does the frontmatter example in `curate-project-knowledge`, which no longer carries inline YAML comments that made `type` invalid.
- Generated skills, `AGENTS.md`, gate documentation, and error messages use `npx agentic-repo-kit <command>`, which works without a global install, instead of the bare `agentic-repo` binary.
- The annealing closure classes now map to the run-diagnosis destinations, and `One-Off` replaces `One-Off Incident`.

### Changed

- `verify` enforces every `knowledge lint` category: frontmatter issues, orphan pages, uncovered raw sources, and malformed log entries now block hooks and CI once `update` refreshes the pinned verifier. Run `knowledge lint` to see the same findings first.
- The knowledge lint workflow runs the engine first and limits manual review to conflicting decisions, stale assumptions or proposals, and unrecorded contradictions.
- The ADR template follows the official `create-architectural-decision-record` structure, and `govern-development-task` creates task ADRs with `adr new`, asking only for inputs it cannot derive.
- Lifecycle skills load only when their trigger matches the task; `govern-development-task` lists typical skill sets for a bug fix, a small change, and a new feature.
- Log tags add `decision`, `implementation`, `routine`, and `release` for lifecycle work.

### Upgrade notes

- `docs/templates/` and `docs/adr/README.md` are user-owned, so `update` keeps your copies. To adopt the new wiki page and ADR templates and the renumbering guidance, delete those files and rerun `npx agentic-repo-kit update`, which recreates missing files.

## [0.7.0] - 2026-11-03

Generated hook and CI projections now pin the generating kit version and pass the new `verify --adr` and `--routine` options. Decisions recorded in `ADR-0013`; release recorded in `ADR-0014`.

### Fixed

- `update` no longer silently overwrites kernel files you modified (for example `AGENTS.md`, `CLAUDE.md`): files are compared with their `scaffold.lock` hash, conflicts abort the update, and `--force` overrides.
- `update` refuses to run without `scaffold.lock` instead of overwriting files in a never-initialized repository.
- `--git-exclude` now derives root-anchored patterns from `scaffold.lock`, covering `.claude/agents/`, `.codex/agents/`, `.gemini/agents/`, `.cursor/rules/`, and `opencode.json`, which previously leaked into tracked changes.
- `verify` treats kit-managed files as non-source, so kernel upgrades no longer trip the ADR gate.
- Pre-push hooks and CI check new branches against their merge-base instead of skipping the ADR gate.
- `plugin.json` version aligned with `package.json` (was `0.4.0`); README navigation anchors and the Cursor adapter path corrected.

### Added

- `verify --adr <ids>`: follow-up work can cite the `Accepted` ADR that governs it; hooks and CI extract `ADR-NNNN` from commit messages and the PR title/body.
- Routine tier and exempt paths for the ADR gate: a human-owned `docs/adr/gate.json` lists `exempt` globs and `routine` globs; `verify --routine` (or an `ADR: routine` commit line, detected by hooks and CI) accepts in-scope changes that are recorded in `docs/wiki/log.md`.
- `init --profile core|full` (default `full`): install only the governance kernel skills; `update` keeps the recorded profile.
- `update` removes unmodified files the kit no longer generates (dropped runtimes, enforcement changes, retired agents) and reports modified ones.
- `validate:plugin` fails on plugin/blueprint asset drift and plugin/package version skew; the npm `version` script keeps `plugin.json` in sync.

### Changed

- Hook and CI projections run `npx agentic-repo-kit@<generating version>` instead of the unpinned latest release, with `npx` detached from the hook's stdin.
- Retired the overlapping `security-reviewer` and `qa-test-engineer` roles; the registry routes to `security-auditor` and `test-engineer` with the kernel's handoff obligations; `code-reviewer` and `software-architect` now have an explicit before/after-implementation boundary.

## [0.6.0] - 2026-09-04

### Added

- Mandatory per-page YAML frontmatter (`type`, `title`, `created`, `updated`, and a non-empty `sources` list on fact-bearing pages) across the wiki knowledge base, validated by `knowledge lint` with a dependency-free parser. Decision recorded in `ADR-0012`.
- Extended `knowledge lint` with orphan-page, uncovered-raw-source, and malformed-log-entry checks, plus the optional `sources/`, `entities/`, and `concepts/` wiki taxonomy. Decision recorded in `ADR-0011`.

### Changed

- Hardened the `curate-project-knowledge` skill with the three-layer contract (immutable `docs/raw/`), fixed contradictions and log-entry formats, query-to-concept promotion, and house-style guardrails.
- Blueprint `docs/wiki/` templates now ship conformant frontmatter so freshly initialized repositories pass `knowledge lint` out of the box.

### Documentation

- Aligned `README.md` to describe typed wiki frontmatter and the full set of `knowledge lint` checks.

## [0.5.2] - 2026-09-04

### Changed

- Bumped `actions/upload-artifact` from `@v4` to `@v5` in the `ci-cd-and-automation` skill example, completing the Node 24 GitHub Actions currency pass. Decision recorded in `ADR-0010`.

### Documentation

- Documented in `docs/releasing.md` that releases modifying files under `.github/workflows/**` require a token with the `workflow` scope (`gh` as git credential helper satisfies this).

## [0.5.1] - 2026-09-04

### Changed

- Bumped `actions/checkout` and `actions/setup-node` from `@v4` to `@v5` (the first major line running on Node 24) across the repository workflows, the canonical generated governance workflow, and the `ci-cd-and-automation` skill examples, clearing the GitHub Actions Node 20 deprecation warning. Decision recorded in `ADR-0009`.

## [0.5.0] - 2026-09-04

### Added

- Added `agentic-repo verify` command for deterministic governance checks: knowledge lint, ADR status integrity, and an optional ADR gate that flags tracked source changes lacking an `Accepted` ADR.
- Added the `--enforce ci|hooks|none` axis (default `none`) projecting opt-in enforcement: a GitHub Actions governance workflow (`ci`) and a transparent local pre-push hook installed via `core.hooksPath` (`hooks`), both delegating to `verify`.
- Documented governance enforcement modes in `PRD-0006` and `ADR-0008`.
- Included a top-level `THIRD_PARTY_NOTICES.md` in the published package.

### Fixed

- `agentic-repo doctor` no longer reports an otherwise-healthy repository as unhealthy after expected drift in preserved user-owned documentation paths (`docs/wiki/`, `docs/adr/`, `docs/product/`, `docs/raw/`, `docs/specs/`, `docs/templates/`).

## [0.4.0] - 2026-09-02

### Added

- Added `agentic-repo update` (alias `upgrade`) command to upgrade kernel rules, skills, workflows, and runtime adapters without overwriting project-specific user documentation (`docs/wiki/`, `docs/adr/`, `docs/product/`, `docs/raw/`).
- Documented non-destructive kernel update architecture in `PRD-0005` and `ADR-0007`.

## [0.3.1] - 2026-09-02

### Fixed

- Fixed ASCII/Unicode border alignment in README architecture diagram across markdown renderers (GitHub, npm, mobile).

## [0.3.0] - 2026-09-02

### Added

- Mandated visible `### 🔬 End-of-Task Annealing Diagnosis` block on task completion for all tasks originating from an Architectural Decision Record (ADR).
- Enhanced `agentic-repo knowledge lint` with page-level source provenance inheritance (`**Source**: docs/raw/...` in header).
- Documented annealing closure and provenance inheritance decisions in `PRD-0004` and `ADR-0006`.

## [0.2.2] - 2026-08-31

### Fixed

- Added `agentic-repo-kit` bin mapping to `package.json` so `npx agentic-repo-kit` executes seamlessly.

## [0.2.1] - 2026-08-31

### Fixed

- Added `THIRD_PARTY_NOTICES.md` to default local Git exclusion patterns so no scaffolding files remain untracked after `agentic-repo exclude`.

## [0.2.0] - 2026-08-31

### Added

- Added `--git-exclude` flag to `agentic-repo init` for zero-footprint local initialization in enterprise/restricted repositories.
- Added standalone `agentic-repo exclude` command to inspect (`--list`), add, or remove (`--remove`) managed `.git/info/exclude` rules.
- Documented local git exclude architecture in `PRD-0003` and `ADR-0005`.

## [0.1.1] - 2026-08-31

### Changed

- Redesigned `README.md` into a high-polish developer tooling showcase with a dark minimalist aesthetic, visual architecture map, value pillars, comparison matrix, conversational workflow prompt cards, and CLI documentation.
- Added rich discoverability keywords and refined package descriptions to `package.json` for npm registry search.
- Documented developer showcase decisions in `PRD-0002` and `ADR-0004`.

## [0.1.0] - 2026-08-31

### Added

- Dependency-free `agentic-repo` CLI with assisted runtime detection.
- Universal knowledge, governance, skill, agent, and self-annealing kernel.
- Selective adapters for Codex, Claude Code, GitHub Copilot, Antigravity, Gemini CLI, Cursor, OpenCode, and Kiro.
- Official GitHub ADR and PRD skills plus the Addy Osmani lifecycle skill pack.
- Mandatory human-approved task ADR workflow.
- Deterministic repository diagnosis, knowledge linting, and governed artifact creation.
- Pinned upstream provenance and third-party license notices.
