# Update an existing repository

Upgrade kernel skills, workflows, operating contracts, and runtime adapters to the latest release without overwriting your customized project documentation (`docs/wiki/`, `docs/adr/`, `docs/product/`, `docs/raw/`):

```bash
npx agentic-repo-kit update
```

`update` also refreshes the kit version pinned in generated instructions, hooks, and CI. It never enables the low-risk tier on its own; opt in with `npx agentic-repo-kit update --enable-low-risk` (see [Enforce governance](enforcement.md)).

> **Zero Knowledge Loss:** `update` exclusively refreshes the operating kernel (`.agents/skills/`, `.agents/workflows/`, `AGENTS.md`, adapters) and preserves all your project wiki pages and decisions. If you use `--git-exclude`, your local Git exclusions are refreshed automatically.

> **Your edits survive updates:** you can customize kernel files, for example by adding project rules to `AGENTS.md`, tuning an agent, or extending `.github/copilot-instructions.md`. `update` merges your changes with the kit's in a three-way merge against the content the kit originally wrote:
>
> - **The base.** `update` rebuilds that content from the kit version recorded in `scaffold.lock`. It downloads the version from your configured npm registry, checks it against the registry's integrity hash, and caches it. It uses a file only when it matches the hash in the lock. A lock written before 0.7.0 records no version: `update` then tries the older versions, newest first, until each file matches.
> - **Version pins.** The kit version in generated commands changes at every release. `update` moves the pins that the kit wrote before it merges, so a line that you edited conflicts only when the kit changed its text.
> - **Overlapping edits.** When your edits and the kit's touch the same lines, the file gets conflict markers (`<<<<<<< yours` … `>>>>>>> agentic-repo-kit <version>`) and every other file is still updated. `update` lists the file and exits with status 1, and `doctor` and `verify` report the markers until you resolve them.
> - **A file you rewrote.** When less than 20% of the kit's lines are left in a file, `update` treats it as your own document and does not change it. It lists what the kit changed in its own text since the last update, by section, so that you can bring over what you want. Each change is listed once; `--dry-run` shows the list without using it up. Short files, with fewer than 10 lines of text from the kit, are always merged.
> - **No base.** Offline, or when the base cannot be verified, your file is kept unchanged and listed, and a later `update` merges it.
> - **`--force`** takes the kit's version instead.
> - **Retired files.** Files the kit no longer generates (a dropped runtime, a changed enforcement mode, a retired agent) are removed when unmodified and kept when you changed them.
>
> `update` requires `scaffold.lock`: run `init` on a new repository, and keep the lock with the repository. If it is lost, see [Recover a repository without `scaffold.lock`](#recover-without-lock).

> **Safe by design:** During `init`, existing files with identical content are safely skipped. If any file has divergent content, `init` stops before writing anything and reports the conflicts. Use `update` to upgrade the kernel while preserving user knowledge.

> **Enterprise / Local-first ready:** Use `--git-exclude` (or `agentic-repo exclude`) to automatically manage `.git/info/exclude`. This lets you use AI agents on strict client repositories without modifying `.gitignore` or pushing files upstream. The root-anchored patterns are derived from the files listed in `scaffold.lock`, so every generated adapter file stays hidden. In a linked worktree (`git worktree add`), the exclusions and the hooks path are written to the shared Git directory, where Git reads them. Kit files must be either committed or excluded: `doctor` warns about any that are neither, because untracked files tend to be deleted to clean `git status` (losing `scaffold.lock`) or committed by mistake.

<a id="recover-without-lock"></a>

## Recover a repository without `scaffold.lock`

`update` and `doctor` tell a missing lock apart from an unreadable one and from invalid content (for example merge-conflict markers), and name the next step. When the kernel files exist but `scaffold.lock` is gone, recover in this order:

1. **Restore the lock** from version control or from the machine that initialized the repository, then run `update` as usual.
2. **Rebuild the original lock** when you know the kit version that generated the kernel and the runtimes it used (add `--enforce ci` or `--enforce hooks` if the repository used one). Only the files you changed are then reported as conflicts:

   ```bash
   npx --yes agentic-repo-kit@<version> init --yes --runtime <ids|none> --cwd /tmp/original-kernel
   cp /tmp/original-kernel/scaffold.lock .
   npx agentic-repo-kit update --dry-run
   ```

3. **Adopt the kernel** otherwise:

   ```bash
   npx agentic-repo-kit update --adopt --runtime <ids|none> --dry-run
   ```

   Without a lock, the kit cannot tell its older files from your edits, so every kernel file that differs from the current version is a conflict and nothing is written. Back up the files you customized (for example project rules in `AGENTS.md`), then run the command again with `--yes --force` instead of `--dry-run`. User-owned documentation is preserved as in every update, and the update writes a new `scaffold.lock` and `scaffold.yaml`.

   You can omit `--runtime` when `scaffold.yaml` still lists the runtimes. Auto-detection is not used, because the kernel's own `.agents/agents/` and `.agents/rules/` match the Antigravity markers. `--adopt` never replaces an existing lock. Files that an older version generated and the current version no longer does stay on disk for you to remove.

Commit `scaffold.lock` and `scaffold.yaml` (or keep the local copies with `--git-exclude`), and keep them out of clean-up scripts.
