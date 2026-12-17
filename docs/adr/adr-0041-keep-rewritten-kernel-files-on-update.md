---
title: "ADR-0041: Keep Rewritten Kernel Files on Update"
status: "Accepted"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["update", "merge", "agents-md", "safety"]
supersedes: ""
superseded_by: ""
---

# ADR-0041: Keep Rewritten Kernel Files on Update

## Status

**Accepted** by Giovanni Fiore on 2026-12-17 ("Accetto l'ADR-0041").

## Context

ADR-0028 merges a customized kernel file line by line against the text that the kit wrote. This works when the owner adds rules to the kit's text. It fails when the owner has replaced the text with a document of their own.

Two private projects had an `AGENTS.md` of this kind. Their update from 0.15.0 to 0.18.0 gave the same result in both, and a generic rewritten file reproduces it:

- Three conflict blocks appeared in unrelated places. In two of the three files, one block broke a Mermaid diagram. The kit's side had no section headings, so it did not show where its rules belonged.
- **One kit paragraph was inserted outside the markers**, for example after an ADR template. An owner who resolves only the marked blocks keeps a misplaced rule. `doctor` and `verify` cannot report it.
- The only safe resolution was to restore the owner's file and add the useful rules by hand. Every user with a rewritten file would repeat this.

The cause is in `merge.mjs`. It treats every equal line as common ground, including blank lines. The kit's text and a rewritten file share almost nothing else, so the merge attaches the kit's changes to unrelated blank lines.

A prototype ignores a run of equal lines when none of them contains a letter or a digit. These are the results of an update to 0.18.0. "Kit lines kept" is the share of the base's lines with a letter or digit that are still in the owner's file.

| Owner's file | Kit lines kept | Conflicts now | Misplaced kit lines now | Conflicts, prototype | Misplaced, prototype |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Private project A, rewritten | 0% | 3 | 1 | 1 | 0 |
| Private project B, rewritten | 2% | 3 | 1 | 2 | 0 |
| Generic file, rewritten | 2% | 3 | 1 | 2 | 0 |
| Generic file, second half rewritten | 47% | 2 | 1 | 2 | 0 |
| Generic file, one kit section removed | 83% | 1 | 0 | 1 | 0 |
| Generic file, one kit line edited | 98% | 0 | 0 | 0 | 0 |
| Private projects C and D, rules added | 100% | 0 | 0 | 0 | 0 |

The last three rows, and a file adopted with `--keep-instructions`, give exactly the same output with and without the prototype. All 171 existing tests pass with it.

The prototype removes the misplaced lines. It still leaves large conflict blocks in a rewritten file, where one side is the owner's document and the other is the kit's. Those blocks do not help the owner.

## Decision

1. **Merge only on meaningful common lines.** A run of equal lines counts as common ground only when at least one of its lines contains a letter or a digit. Blank lines, rules, and code fences alone no longer hold a change in place. This applies to every merged file.
2. **Recognize a rewritten file.** A file is rewritten when it keeps less than 20% of the lines with a letter or digit that the kit wrote. Files for which the kit wrote fewer than 10 such lines are always merged, because one edit would change the share too much.
3. **Keep the rewritten file.** `update` does not change it and writes no markers. Every other file is updated as usual.
4. **Show what changed in the kit's text.** `update` prints the difference between the kit's earlier and new text for that file, with the section heading of each change, and says that the owner decides what to bring over. `--json` contains the same difference. A dry run shows it too, so the owner can read it before anything is written.
5. **Report each change once.** The lock records the new kit version and hash for the file. The next update shows only later changes. The exit status is 0, because nothing is left to resolve.
6. **Keep the other rules of ADR-0028.** `--force` still takes the kit's version. When the base cannot be rebuilt, the file is kept with the reason, as today.

## Consequences

### Positive

- **POS-001**: `update` never puts a kit rule in an unrelated section of a rewritten file.
- **POS-002**: A project with its own contract updates in one command, with a short list of changes to consider.
- **POS-003**: Files that keep most of the kit's text merge as before.
- **POS-004**: No new setting, flag, or file.

### Negative

- **NEG-001**: The kit's new rules do not reach a rewritten file unless someone brings them over. The output says so. After the update is applied, the same difference is not shown again.
- **NEG-002**: The 20% limit is a choice, not a proof. It lies in the gap between 2% and 47% in the cases measured, and only a few files were measured. A file just above the limit gets conflict blocks, which are safe after decision 1.
- **NEG-003**: When two changes are separated only by blank lines, they can become one larger conflict block.
- **NEG-004**: Repositories that already resolved such a conflict can still contain a misplaced paragraph. The changelog will describe how to look for it.

## Alternatives Considered

### Only ignore blank lines as common ground

- **ALT-001**: **Description**: Implement decision 1 alone.
- **ALT-002**: **Rejection Reason**: It is the smallest fix and removes the silent error. But a rewritten file still receives a conflict block that contains most of it, at every update that changes the kit's text.

### Let the owner declare the file as their own

- **ALT-003**: **Description**: Add a setting in `scaffold.yaml` that excludes `AGENTS.md` from the merge.
- **ALT-004**: **Rejection Reason**: The owner would learn about the setting only after a bad merge. The content already shows that the file was rewritten. The setting can be added later if the limit proves wrong.

### Merge by section heading

- **ALT-005**: **Description**: Match sections by their headings and merge each one separately.
- **ALT-006**: **Rejection Reason**: A rewritten file has none of the kit's headings, so there is nothing to match. It also works only for Markdown, and a renamed heading would look like a removed section.

### Keep the file and repeat the difference at every update

- **ALT-007**: **Description**: Keep the old lock entry, as `update` does for a file without a base, and exit with status 1.
- **ALT-008**: **Rejection Reason**: The list would grow at each release, and an owner who has decided to ignore a change could never finish the update.

### Add the kit's text above the owner's

- **ALT-009**: **Description**: Treat the file as `init --keep-instructions` does.
- **ALT-010**: **Rejection Reason**: The owner removed that text on purpose. It can contradict the rules that replaced it, for example about approvals and commits.

## Implementation Notes

- **IMP-001**: Write the tests first, with generic files:
  - a rewritten file stays byte for byte the same, has no markers, and the other files are updated;
  - the output and `--json` contain each kit change with its section heading;
  - a second update to the same version reports nothing, and a later version reports only its own changes;
  - no kit line appears outside the markers of a half-rewritten file, unless its section is still there;
  - a file just below and just above the limit, and a file with fewer than 10 lines, behave as decided;
  - CRLF line endings, `--force`, `--dry-run`, and a missing base.
- **IMP-002**: Keep the existing merge tests unchanged. They must pass.
- **IMP-003**: Filter the common lines in `merge.mjs`, classify the file in `writer.mjs`, and print the difference from `cli.mjs` and `ui.mjs`.
- **IMP-004**: `doctor` keeps listing the file as customized (ADR-0030).
- **IMP-005**: Update `docs/updating.md`, the CLI reference, the changelog, and the wiki. Release as a minor version under its own release ADR.
- **IMP-006**: Clarified during implementation: version pins are not listed as changes, because they move at every release. A rewritten file whose only kit changes are pins is reported as having no kit changes.

## References

- **REF-001**: [ADR-0028](adr-0028-automatic-three-way-merge-of-customized-kernel-files-on-update.md): the three-way merge that this ADR refines.
- **REF-002**: [ADR-0030](adr-0030-customized-kernel-files-are-reported-not-unhealthy.md): customized files are reported, not unhealthy.
- **REF-003**: [ADR-0037](adr-0037-adopt-existing-instruction-files-on-init.md): the kit's text and the owner's rules in one file.
