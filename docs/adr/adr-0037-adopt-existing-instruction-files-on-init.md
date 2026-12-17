---
title: "ADR-0037: Adopt Existing Instruction Files on init"
status: "Accepted"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["init", "adoption", "agents-md", "claude-md", "safety"]
supersedes: ""
superseded_by: ""
---

# ADR-0037: Adopt Existing Instruction Files on init

## Status

**Accepted** by Giovanni Fiore on 2026-12-17 ("Accetto l'ADR-0037").

## Context

Issue #7 reports that `init` writes nothing when the repository already has a different `AGENTS.md` or `CLAUDE.md`. Teams that already use a coding agent usually have one, so the first run stops for the people most likely to try the kit. The output names the file and gives no next step.

Reproductions with 0.16.0 stop in each of these setups:

| Setup | Files in conflict |
| :--- | :--- |
| Only `CLAUDE.md` with rules | `CLAUDE.md` |
| `AGENTS.md` with rules, and a `CLAUDE.md` that contains only `@AGENTS.md` | both |
| `CLAUDE.md` as a symbolic link to `AGENTS.md` | both |
| Copilot instructions, `opencode.json`, and an existing `docs/adr/README.md` | all three |
| An agent with the same name as one of the kit's, or a `THIRD_PARTY_NOTICES.md` | both |

Since ADR-0028, `update` merges a customized kernel file against the text that the kit wrote. A file that contains the kit's text followed by the owner's rules is therefore already supported. In a prototype, repositories set up this way with 0.14.0 and 0.15.0 updated to 0.16.0 without conflicts, kept every rule, and stayed healthy under `doctor`.

## Decision

1. **Ask first.** When existing files stop `init` and all of them can be adopted, an interactive run shows what would happen to each file and asks for a separate confirmation, with "no" as the default. A non-interactive run needs the new flag `--keep-instructions`. `--yes` alone keeps the current behavior: nothing is written, and the exit status is 1.
2. **Adopt by file type.**

   | Existing file | Result |
   | :--- | :--- |
   | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` | The kit's text, then the heading `## Instructions from before Agentic Repo Kit`, then the owner's text unchanged |
   | One of these files whose non-blank lines are all in the kit's version, such as a lone `@AGENTS.md` | The kit's file |
   | One of these files as a symbolic link to another file adopted in the same run | The link is replaced by the kit's file, because the target keeps the owner's text |
   | `opencode.json` and the documentation under `docs/` that the owner maintains | The owner's file, unchanged |
   | Anything else, including other symbolic links | Not adopted |

3. **All or nothing.** If any file cannot be adopted, `init` writes nothing and lists each one with its next step.
4. **Record the kit's text in the lock.** `scaffold.lock` keeps the hash of the kit's version, so `doctor` lists the file as customized and `update` merges it.
5. **First run only.** `--keep-instructions` is refused when `scaffold.lock` exists, with a pointer to `update`. A second run cannot add the owner's text twice.
6. **Explain the stop.** Without the confirmation or the flag, the conflict message names the flag and the manual steps.
7. **Correct the `--force` help text** (issue #8), which still describes the behavior before ADR-0028.

## Consequences

### Positive

- **POS-001**: A repository with existing instructions can adopt the kit in one step.
- **POS-002**: The owner's text stays in the same file, so each tool still loads it and relative links still work.
- **POS-003**: Later updates use the existing merge, with no new file format or state.

### Negative

- **NEG-001**: The owner's rules can contradict the kit's, for example about commits or approvals. The kit cannot detect this. The output asks the owner to review the combined file.
- **NEG-002**: Instruction files become longer, and agents load them in every session.
- **NEG-003**: If a future version adds a section at the end of one of these files, `update` leaves conflict markers there, as the prototype showed. The owner's text is kept. The last section of `AGENTS.md` ended with the same line in every version so far.
- **NEG-004**: Rules in `CLAUDE.md` still reach only Claude Code. The owner decides whether to move them to `AGENTS.md`.
- **NEG-005**: Agents with the same name and an existing `THIRD_PARTY_NOTICES.md` still need a manual step.

## Alternatives Considered

### Only explain the manual steps

- **ALT-001**: **Description**: Keep the stop and print how to move the file aside and add the rules back.
- **ALT-002**: **Rejection Reason**: Every user would repeat the same steps, which the contract treats as a product gap. Decision 6 keeps the explanation for those who decline.

### Adopt automatically

- **ALT-003**: **Description**: Combine the files without asking.
- **ALT-004**: **Rejection Reason**: Instruction files control how agents behave. Changing them without consent breaks the rule that initialization never silently overwrites files.

### Move the owner's rules to a separate file

- **ALT-005**: **Description**: Save the old text under `.agents/rules/` and refer to it from `AGENTS.md`.
- **ALT-006**: **Rejection Reason**: Tools support imports differently, so some would load the rules only if the agent follows the reference. Relative links in the text would also break.

### Put the owner's rules first

- **ALT-007**: **Description**: Place the old text above the kit's text.
- **ALT-008**: **Rejection Reason**: The old text usually starts with its own title, so the kit's sections would appear to belong to it.

## Implementation Notes

- **IMP-001**: Classify conflicts in `writer.mjs`, and ask or check the flag in `cli.mjs`. Check for symbolic links before reading or writing, so that no write goes through a link.
- **IMP-002**: Write the tests first. Cover every row of both tables, the default answer, `--yes` without the flag, `--json`, `--dry-run`, a second run, files without a final newline or with CRLF line endings, and `update` after adoption.
- **IMP-003**: Compare the owner's text byte for byte before and after adoption.
- **IMP-004**: Update the README, the CLI reference, the bootstrap skill, the changelog, and the wiki. Release as a minor version under its own release ADR.

- **IMP-005**: Clarified during implementation: a link is replaced only when it leads to `AGENTS.md`. The kit's adapters send every tool there, so with any other target a tool would lose the owner's rules. The classification is in `adoption.mjs`. Text that is not valid UTF-8 is not adopted, because it could not be kept unchanged.

## References

- **REF-001**: [Issue #7](https://github.com/gfiore88/agentic-repo-kit/issues/7) and [issue #8](https://github.com/gfiore88/agentic-repo-kit/issues/8)
- **REF-002**: [ADR-0028](adr-0028-automatic-three-way-merge-of-customized-kernel-files-on-update.md)
- **REF-003**: [ADR-0030](adr-0030-customized-kernel-files-are-reported-not-unhealthy.md)
