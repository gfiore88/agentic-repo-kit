---
title: "ADR-0039: Keep Friction Diagnoses and Detect Repeats"
status: "Accepted"
date: "2026-12-17"
authors: "Giovanni Fiore"
tags: ["self-annealing", "diagnosis", "instructions", "status"]
supersedes: ""
superseded_by: ""
---

# ADR-0039: Keep Friction Diagnoses and Detect Repeats

## Status

**Accepted** by Giovanni Fiore on 2026-12-17 ("Accetto l'ADR-0039"). It changes what issue #16 asked for, based on the evidence below.

## Context

Issue #16 proposes that agents list the instructions that influenced each task, so that the owner can find unused and outdated rules. Before designing it, we checked what happens to the diagnosis that agents already write at the end of each task (ADR-0006).

The data comes from the Claude Code sessions of one private project that has used the kit for about a month:

| Measure | Count |
| :--- | :--- |
| Distinct closing diagnoses | 100 |
| Classified `None` | 75 |
| Classified `Tooling Gap` | 14 |
| Classified `Agent Method` | 10 |
| Classified `Product/Domain Scope` | 1 |
| Proposal files created from the 10 `Agent Method` diagnoses | 0 |

The project's only proposal came from a session in another tool. Of the 10 `Agent Method` diagnoses:

- 5 said that an existing rule already covered the case, so nothing had to change;
- 4 described a missing rule and offered to write a proposal if the owner wanted one, and no proposal followed;
- 1 was called a one-time mistake.

The diagnoses stayed in the chat, so no later session could see that a problem was coming back. One did. The approved rule tells agents to chain checks with `&&` so that a failed check stops the commit. In the six days after its approval, three sessions lost a failure in a chain because they piped the check into `tail`, which returns its own exit status. One of the three was classified `None`, and the other two were considered covered by the rule or by its wording. Each session judged its case alone, and nobody saw that the rule was incomplete.

The process loses its evidence before the owner can use it. A longer report in the chat would be lost in the same way.

## Decision

1. **Write the diagnosis down.** When a task had friction worth a class other than `None`, or friction that involved an existing instruction, the agent adds an entry to `docs/wiki/log.md`:

   ```markdown
   ## [2026-12-07] friction | A pipe hid the exit code of a failed test

   - Class: Agent Method
   - Instruction: AGENTS.md, Commit discipline
   - Outcome: proposal .agents/annealing/proposals/2026-12-07-check-exit-codes.md
   ```

   `Instruction` names the rule that was missing, unclear, outdated, or not enough, or says `none`. `Outcome` is a proposal, a commit, an issue, or `recorded`. The entry follows the existing safety rules: no secrets, personal data, or transcripts.
2. **Create the proposal instead of offering it.** A generalizable `Agent Method` diagnosis produces a `PENDING` file in the same task. The file changes no rule, so it needs no permission. Approval stays with a person.
3. **Treat "already covered" as evidence.** Before choosing that answer, the agent searches the log for earlier friction entries about the same instruction. A second case means that the instruction does not work as written, and the agent proposes a revision.
4. **Show repeats.** `status` reports the friction entries since the last `review` entry and names each instruction that appears more than once.
5. **Review on evidence.** When `status` shows a repeated instruction or 10 friction entries, the agent suggests a review of the instructions to the owner. The review can also propose to merge or remove rules. It ends with a `review` entry in the log.
6. **Do not list every instruction that influenced a task.** Issue #16 can return to this if the friction entries prove insufficient.

## Consequences

### Positive

- **POS-001**: A problem that returns in another session or tool becomes visible.
- **POS-002**: Approved rules get feedback. The case above would have led to a revision after the second failure.
- **POS-003**: Nothing is added to tasks without friction, and the log format already exists.

### Negative

- **NEG-001**: The entries still depend on the agent's honesty and judgment. Friction that it does not notice stays invisible.
- **NEG-002**: Repeats are found by comparing the `Instruction` line. Different wording for the same rule hides a repeat, so agents must use the file and the section heading.
- **NEG-003**: More `PENDING` proposals reach the owner. At the observed rate, that is fewer than one in two days.
- **NEG-004**: Rules that nobody uses remain hard to find. Only the review can question them.

## Alternatives Considered

### List the influencing instructions after every task

- **ALT-001**: **Description**: The original proposal of issue #16.
- **ALT-002**: **Rejection Reason**: It adds text to every task, including the 75% without a finding, and the owner cannot verify it. The data shows a loss of existing evidence, not a lack of reports.

### Keep the diagnosis in the chat and only change the wording

- **ALT-003**: **Description**: Tell agents to take repeats more seriously.
- **ALT-004**: **Rejection Reason**: A new session cannot see earlier chats, so it cannot know that a problem is a repeat.

### Store one file per run

- **ALT-005**: **Description**: Use `.agents/annealing/runs/` for every diagnosis.
- **ALT-006**: **Rejection Reason**: Many small files are harder to read and compare than log entries. The folder stays available for longer evidence.

## Implementation Notes

- **IMP-001**: Change the canonical contract, the annealing skill and prompts, the `run-evidence-analyst` role, and `status`. `knowledge lint` already accepts new log tags.
- **IMP-002**: Write the tests first: no entries, entries before and after a review, repeated and differently worded instructions, incomplete entries, and `--json`.
- **IMP-003**: Success measure, checked after a month in the same project: every `Agent Method` diagnosis has an entry, and every repeated instruction has a proposal. If agents do not write the entries, the instructions alone are not enough, and a check in `verify` is the next option.
- **IMP-004**: The counts come from a text search of local session files, with duplicates from resumed sessions removed. They cover one project, one owner, and one tool. They show where evidence is lost, not how often that happens elsewhere.
- **IMP-005**: Clarified during implementation: the review entry is written as `review | instructions: ...`, so that reviews of other things do not reset the count. `status` ignores case, spacing, and punctuation when it compares instructions.
- **IMP-006**: Trial before the merge: a new Claude Code agent closed a task in a test repository where the log already had one entry about the same instruction. It was not told what was being tested. It added the friction entry, recognized the second case, created the `PENDING` proposal, and left `AGENTS.md` unchanged. This is one run with a clearly described incident. It does not show how often agents notice friction on their own.

## References

- **REF-001**: [Issue #16](https://github.com/gfiore88/agentic-repo-kit/issues/16)
- **REF-002**: [ADR-0006](adr-0006-mandatory-annealing-closure-and-page-provenance.md)
- **REF-003**: [ADR-0015](adr-0015-run-efficiency-hardening-of-the-generated-kernel.md)
- **REF-004**: [Governed Agent Self-Annealing](https://gist.github.com/gfiore88/c0dff64209c0e8d94a0654dd1b74399e)
