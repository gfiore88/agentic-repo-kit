---
title: "ADR-0044: Fewer Manual Merges on Update"
status: "Accepted"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["update", "merge", "scaffold-lock", "version-pins"]
supersedes: ""
superseded_by: ""
---

# ADR-0044: Fewer Manual Merges on Update

## Status

**Accepted** by Giovanni Fiore on 2026-12-17 ("Accetto l'ADR-0044").

## Context

Since ADR-0028, `update` merges customized kernel files by itself. The update of a private project that started with an early version showed two cases where the owner still has to do it by hand.

**Locks without a version.** The lock records the kit version only since 0.7.0. For an older repository, `update` keeps every customized file and applies no kit change to it, because it does not know the base. The project had 11 such files. The version could be found, because the lock has the hash of each file: all 123 matched a repository created with 0.6.0. With that version added to the lock by hand, `update` merged or kept 7 of the 11 files without help.

**Version pins.** Generated commands contain the kit version, such as `agentic-repo-kit@0.19.0`, and the pin changes at every release. If the owner edits a line with a pin, the same line has changed on both sides at each update, so it conflicts every time, even when the kit changed nothing else. Seven files have such lines, among them the rules on ADRs in `AGENTS.md`, which owners are likely to adapt.

A prototype was compared with 0.19.0. The test repository has two edited lines with a pin (or the line that later received one), in `AGENTS.md` and in the task lifecycle, and the owner's own section at the end of `AGENTS.md`:

| Created with | 0.19.0 | Prototype |
| :--- | :--- | :--- |
| 0.1.0, 0.2.2, 0.6.0 | 2 files kept, no kit change applied | 2 files with conflict markers on the edited rules |
| 0.15.0 | 2 files with conflict markers | 2 files merged |
| 0.18.0 | 2 files with conflict markers | 2 files merged |

The conflicts that remain in the first row are real: the kit rewrote the same rules after 0.6.0.

There is also a small defect. Thirty generated files end with an extra blank line, which markdownlint reports as MD012. Projects that require a clean lint must correct files that the kit wrote.

## Decision

1. **Find the base of an old lock by its hashes.** When the lock has no version, `update` rebuilds the files from the versions published before 0.7.0, from the newest to the oldest, and stops when every customized file has a base. A file's content is used only when its SHA-256 equals the hash in the lock, as ADR-0028 requires, so a wrong version cannot be used. The list of versions is fixed in the code, because no new version can lack the field.
2. **Ignore the kit's own pins in the merge.** Before the merge, the pin that the kit wrote in the base becomes the new pin, in the base and in the owner's file. A pin to any other version stays as it is.
3. **End generated files with one newline.** The plan removes extra blank lines at the end of every generated file, except the unmodified upstream content. The merge treats the base in the same way, so a customized file does not change for this reason alone.

## Consequences

### Positive

- **POS-001**: Repositories created before 0.7.0 get the kit's changes in customized files, without editing the lock.
- **POS-002**: An edited rule conflicts only when the kit changes that rule.
- **POS-003**: New files pass markdownlint's rule on blank lines at the end.

### Negative

- **NEG-001**: `update` can download up to 12 old packages once for a lock without a version. Each one is verified and cached. In the prototype, ten took about five seconds. Offline, the files are kept with the reason, as today.
- **NEG-002**: A command that the owner added with the same pin as the kit also moves to the new version. This keeps it working with the rest, but it also changes a sentence that mentions the old version on purpose, if the sentence contains the full `agentic-repo-kit@<version>`. Rewritten files (ADR-0041) are not touched.
- **NEG-003**: The next update rewrites up to 30 unmodified files for one blank line each. Files under `docs/` that belong to the owner do not change in existing repositories.

## Alternatives Considered

### Ask the owner for the version

- **ALT-001**: **Description**: Add a flag such as `--from 0.6.0`.
- **ALT-002**: **Rejection Reason**: Owners rarely know the version, and the hashes already identify the content.

### Require one version that matches the whole lock

- **ALT-003**: **Description**: Accept a version only when all the hashes in the lock match.
- **ALT-004**: **Rejection Reason**: The hash of each file already proves its content. One unexpected entry would block every other file.

### Remove the pins from the generated text

- **ALT-005**: **Description**: Write the version in one place and refer to it.
- **ALT-006**: **Rejection Reason**: ADR-0017 chose complete commands, because agents run them as written.

### Resolve conflicts that differ only in pins after the merge

- **ALT-007**: **Description**: Run the merge as today and clean up the conflict blocks.
- **ALT-008**: **Rejection Reason**: A block can contain nearby changes too. To align the pins before the merge is simpler and has the same result for lines that nobody edited.

### Leave the blank lines

- **ALT-009**: **Description**: Fix only the file that was reported.
- **ALT-010**: **Rejection Reason**: The other 29 files have the same defect.

## Implementation Notes

- **IMP-001**: Write the tests first, with generic files and the local registry of the merge tests:
  - a lock without a version gets its base from the matching package, and stops at the first match;
  - no match, an unavailable registry, and a changed package keep the file with a clear reason;
  - an edited line with a pin merges, gets the new pin, and stays merged at the next update;
  - an edited line that the kit also changed still conflicts;
  - a pin to another version, and a longer version that starts with the same digits, stay as they are;
  - no generated file ends with a blank line, for every adapter;
  - a customized file with text added at the end, with or without a blank line before it, and a file adopted with `--keep-instructions` do not change only because of decision 3.
- **IMP-002**: The existing 182 tests pass with the prototype.
- **IMP-003**: Change `rebuildBase` in `base.mjs`, the merge step in `writer.mjs`, and the plan in `plan.mjs`. For a file with a base found by its hash, the list of changes of ADR-0041 names that version.
- **IMP-004**: After the update, the lock records the version, so the search runs once.
- **IMP-005**: Update `docs/updating.md`, the changelog, and the wiki. Release as a minor version under its own release ADR.

## References

- **REF-001**: [ADR-0028](adr-0028-automatic-three-way-merge-of-customized-kernel-files-on-update.md): the merge and its verified base.
- **REF-002**: [ADR-0017](adr-0017-version-pinned-projected-invocation-and-tolerant-frontmatter-parsing.md): version pins in generated commands.
- **REF-003**: [ADR-0041](adr-0041-keep-rewritten-kernel-files-on-update.md): rewritten files and the list of kit changes.
