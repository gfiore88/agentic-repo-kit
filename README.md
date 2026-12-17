# Agentic Repo Kit

**Your repository should remember what your AI agents learn.**

Coding agents start every session from the same instructions. What they worked out last time, and why you made a decision, stays in a closed chat. Agentic Repo Kit gives your repository a place to keep it: a wiki, decision records, and agent instructions, all versioned in Git and shared by Claude Code, Codex, Copilot, Cursor, and four other tools.

```bash
npx agentic-repo-kit init --dry-run   # show the plan, write nothing
npx agentic-repo-kit init             # create the files after you confirm
```

[![npm version](https://img.shields.io/npm/v/agentic-repo-kit?color=18181b&labelColor=09090b&style=flat-square)](https://www.npmjs.com/package/agentic-repo-kit)
[![CI](https://img.shields.io/github/actions/workflow/status/gfiore88/agentic-repo-kit/ci.yml?branch=main&label=CI&color=18181b&labelColor=09090b&style=flat-square)](https://github.com/gfiore88/agentic-repo-kit/actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-18181b?labelColor=09090b&style=flat-square)](LICENSE)

Node.js 20 or later. No runtime dependencies.

## An agent asked to change its own instructions

This happened in a project that uses the kit.

1. **The mistake.** Codex ran a check and a commit in one shell command. The check failed, and the commit went through anyway because the commands were joined with `;`.
2. **The diagnosis.** After the task, the agent recorded the evidence and the root cause, and classified the problem as a flaw in its working method.
3. **The proposal.** It suggested adding one line to `AGENTS.md`, and left the file untouched:

   ```diff
   + - In a shell invocation that can commit or push, chain every prerequisite check with `&&`
   +   or enable fail-fast execution so a failed check prevents all later Git mutations.
   ```

4. **The decision.** A person read the diff and approved it. The rule was applied and committed.

Codex made the mistake. Claude Code now reads the same rule, because it lives in the repository.

![The self-annealing loop: an agent hits a problem and classifies the cause. A fact goes to the wiki, a decision to an ADR, a bug to the code. A flaw in method becomes a proposed change to the agent's instructions, which a person reviews. If approved, Git keeps the new rule and the next session starts with it.](docs/assets/self-annealing.png)

This is the [Governed Agent Self-Annealing](https://gist.github.com/gfiore88/c0dff64209c0e8d94a0654dd1b74399e) pattern. There is no solid long-term measurement yet of how many repeated errors it prevents. If you try it, [tell us what you see](https://github.com/gfiore88/agentic-repo-kit/issues).

## What you get

**A wiki your agents maintain.** Put source documents in `docs/raw/`. The agent turns them into linked, cited pages in `docs/wiki/`, and a lint command finds broken links, missing sources, and orphan pages.

**Decisions you approve.** The agent writes a short decision record (ADR) before it implements a new task, then waits for your approval. Small, low-risk tasks can go ahead at once and be reviewed afterwards. You set the limits in `docs/adr/gate.json`.

**Instructions that improve under review.** Agents record what went wrong and propose changes to their own rules with evidence and a minimal diff. `status` shows when the same rule fails more than once. Under the contract, only a person can approve a change.

**One set of rules for every tool.** `AGENTS.md` and `.agents/` are the source. The kit generates the files each tool expects.

It also includes 31 engineering skills, such as test-driven development, code review, and security hardening. Agents load a skill only when the task calls for it.

## Try it

Run `init` in a new or existing repository. It looks for AI tools in the repository and on your machine, shows the plan, and asks before writing. To choose the tools yourself, add for example `--runtime claude-code,codex`.

**Already have an `AGENTS.md` or `CLAUDE.md`?** `init` shows what it would do with each file and asks first. If you agree, it puts the kit's text at the top and your text, unchanged, below it. Later updates keep your rules. In scripts, add `--keep-instructions`. Read the combined file once, because your rules and the kit's can contradict each other.

Commit the generated files, then give your agent a real task:

```text
Start the task "Add Stripe webhook handling" using the governed task lifecycle.
Create the task ADR and wait for my approval before implementation.
```

`npx agentic-repo-kit status` shows what the repository knows and what is waiting for you:

```text
Integrity: healthy
Knowledge: healthy, 4 pages
ADRs (open first):
  ADR-0001 Proposed  Event bus boundary
Pending annealing proposals:
  .agents/annealing/proposals/2026-12-17-verify-lock-before-build.md  Verify lock before build
```

More ready-to-use requests are in [Prompts for everyday work](docs/prompts.md).

### How much it adds

With Claude Code and Codex, version 0.18.0 creates 132 files: skills, agent definitions, workflows, and documentation templates. For a smaller start, the `core` profile with Claude Code creates 83:

```bash
npx agentic-repo-kit init --profile core --runtime claude-code
```

In a client repository where you cannot commit these files, `--git-exclude` keeps them out of Git on your machine.

## When to use it

It fits projects that last months, use more than one AI tool, or have several people who need to know why things are the way they are.

Skip it for throwaway prototypes and one-afternoon scripts. Writing and reviewing decisions takes time, and it pays off only if someone comes back to the project.

## Supported tools

| Tool | `--runtime` ID | What the kit generates |
| :--- | :--- | :--- |
| Claude Code | `claude-code` | `CLAUDE.md` and subagents |
| OpenAI Codex | `codex` | Subagents in `.codex/agents/` |
| GitHub Copilot | `github-copilot` | `.github/copilot-instructions.md` and agents |
| Cursor | `cursor` | `.cursor/rules/agentic-kernel.mdc` |
| Gemini CLI | `gemini-cli` | `GEMINI.md` and agents |
| Google Antigravity | `antigravity` | `GEMINI.md` |
| OpenCode | `opencode` | `opencode.json` and subagents |
| Kiro | `kiro` | `.kiro/steering/agentic-kernel.md` |

## What is enforced, and what is not

By default, the rules are instructions that agents are asked to follow. Nothing technically stops an agent that ignores them.

To have the rules checked, add `--enforce ci` for a GitHub Actions check or `--enforce hooks` for a local pre-push hook. To block merges, also make the CI check required in your branch protection.

The check fails when source code changes without an accepted decision record. It reads the status written in the file, so it cannot prove that a person was the one who accepted it. Review that in the pull request.

If the repository already has Git hooks, for example from Husky, the kit leaves them unchanged and shows how to run its check from your `pre-push` hook. See [Enforce governance](docs/enforcement.md).

## Documentation

- [CLI reference](docs/cli.md): every command, flag, and generated folder
- [Update an existing repository](docs/updating.md): how your edits are merged, and how to recover a lost `scaffold.lock`
- [Enforce governance](docs/enforcement.md): CI, hooks, the low-risk tier, and security guarantees
- [Prompts for everyday work](docs/prompts.md)
- [Changelog](CHANGELOG.md)

## Contributing

Issues and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

```bash
git clone https://github.com/gfiore88/agentic-repo-kit.git
cd agentic-repo-kit
npm install
npm run validate
```

## Credits

The kit builds on Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) pattern, Addy Osmani's [agent-skills](https://github.com/addyosmani/agent-skills), and the ADR and PRD skills from GitHub's [awesome-copilot](https://github.com/github/awesome-copilot). The self-annealing pattern is by [Giovanni Fiore](https://gist.github.com/gfiore88/c0dff64209c0e8d94a0654dd1b74399e).

[MIT License](LICENSE). Third-party skills keep their own licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
