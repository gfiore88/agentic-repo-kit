# CLI reference

## Common CLI flags

The examples use the short `agentic-repo` alias, which requires the global install above; otherwise run them as `npx agentic-repo-kit <command>`.

```bash
# Preview changes without modifying files
agentic-repo init --dry-run

# Explicitly choose target runtime adapters
agentic-repo init --runtime claude-code,github-copilot,cursor

# Install in enterprise/client repositories without polluting Git (.git/info/exclude)
agentic-repo init --git-exclude

# Keep an existing AGENTS.md, CLAUDE.md, GEMINI.md, or Copilot instructions file below the kit's text
agentic-repo init --keep-instructions

# Enforce governance deterministically (opt-in): shared CI gate or transparent local hook
agentic-repo init --enforce ci
agentic-repo init --enforce hooks

# Install only the universal kernel without runtime-specific files
agentic-repo init --runtime none

# Install only the governance kernel skills (default profile: full, all 31 skills)
agentic-repo init --profile core

# Run non-interactively in CI or automated scripts
agentic-repo init --yes --cwd /path/to/project
```

### Files that already exist

`init` never overwrites a file without asking. In a terminal, it shows the list below and asks for a separate confirmation. With `--yes`, it adopts files only if you add `--keep-instructions`.

| Existing file | Result |
| :--- | :--- |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` | The kit's text, then your text unchanged under its own heading |
| One of these that only repeats the kit's lines, such as a lone `@AGENTS.md` | The kit's file |
| A symbolic link to `AGENTS.md` | The kit's file. `AGENTS.md` keeps your text |
| `opencode.json` and documentation under `docs/` | Your file, unchanged |
| Anything else, such as an agent with the same name as one of the kit's | `init` writes nothing and tells you what to move |

The flag works only for the first `init`. After that, use `update`.

Runtime aliases: `claude` (`claude-code`), `copilot` (`github-copilot`), and `gemini` (`gemini-cli`).

## Commands

The CLI provides fast, reproducible commands for repository health, upgrades, and artifact creation. Without a global install, run each command as `npx agentic-repo-kit <command>`. Generated repositories pin the kit version that produced them (`npx --yes agentic-repo-kit@<version> <command>`), the same pin as the hooks and CI, so agents never hit "command not found" or run a stale global install; `update` refreshes the pin:

```bash
# Initialize a new repository
agentic-repo init

# Upgrade kernel skills and rules without touching user documentation
agentic-repo update
agentic-repo update --dry-run        # preview, including the kit's changes to files you rewrote
agentic-repo update --force          # take the kit's version of kernel files you modified instead of merging
agentic-repo update --enable-low-risk # opt in: add the default low-risk tier policy to docs/adr/gate.json
agentic-repo update --adopt --runtime <ids|none> # recover a kernel whose scaffold.lock was lost

# Verify repository integrity: missing kernel files, unresolved conflict markers, and
# the lock make it unhealthy; customized kernel files are listed but supported, and
# pending kit changes and kit files neither committed nor excluded are reported
agentic-repo doctor
agentic-repo doctor --strict          # also count customized kernel files as unhealthy

# Read-only session digest for agents: kernel and knowledge health, every ADR and
# PRD with its status (open first), pending annealing proposals, ADR number
# collisions, and the latest log entries
agentic-repo status
agentic-repo status --json --limit 10

# Verify governance compliance (every knowledge lint check + ADR status and
# number integrity + optional ADR gate)
agentic-repo verify
agentic-repo verify --changed "src/app.ts,docs/adr/adr-0007-event-bus.md"
agentic-repo verify --changed "src/app.ts" --adr ADR-0007
agentic-repo verify --changed "yarn.lock,docs/wiki/log.md" --routine
agentic-repo verify --json

# Check wiki health: typed frontmatter, broken links, unindexed pages, uncited
# facts, orphan pages, uncovered raw sources, and malformed log entries
# (links and markers inside fenced code blocks are ignored)
agentic-repo knowledge lint
agentic-repo knowledge lint --json

# Manage local .git/info/exclude (add, list, or remove)
agentic-repo exclude
agentic-repo exclude --list
agentic-repo exclude --remove

# Create a new Architectural Decision Record (starts as Proposed)
agentic-repo adr new --title "Event bus boundary"

# Low-risk tier: accepted by docs/adr/gate.json with a pending review, then reviewed by a human
agentic-repo adr new --title "Fix date formatting" --tier low-risk
agentic-repo adr review --adr ADR-0008 --decision approved --by "Ada" --quote "Approve ADR-0008"
agentic-repo verify --changed "src/date.js,test/date.test.js" --lines "9:src/date.js,6:test/date.test.js" --require-reviews

# Create a new Product Requirements Document (starts as Draft)
agentic-repo prd new --title "Team invitations"

# Create a new self-annealing directive proposal (starts as PENDING)
agentic-repo anneal new --title "Verify lock before build" --target AGENTS.md
```

## Generated Repository Layout

```text
├── AGENTS.md                    # Canonical operating contract
├── .agents/
│   ├── agents/                  # Runtime-neutral specialist roles
│   ├── skills/                  # First-party & pinned upstream skills
│   ├── rules/                   # Decision, knowledge, security policies
│   ├── workflows/               # Task, ingestion, lint, annealing flows
│   ├── prompts/                 # Diagnosis and diff proposal prompts
│   ├── annealing/               # Evidence summaries & PENDING proposals
│   ├── references/              # Engineering lifecycle checklists
│   ├── hooks/pre-push           # Local governance gate (with --enforce hooks)
│   └── sources.lock.json        # Upstream provenance and revisions
├── docs/
│   ├── raw/                     # Immutable safe source material
│   ├── wiki/                    # Living compiled knowledge base
│   ├── adr/                     # Task decision records
│   │   └── gate.json            # Human-owned ADR gate policy: exempt, routine, lowRisk
│   ├── product/                 # PRDs and product decisions
│   ├── specs/                   # Behavioral specifications
│   └── templates/               # ADR, PRD, wiki page, and annealing proposal templates
├── .github/workflows/governance.yml  # CI governance gate (with --enforce ci)
├── scaffold.yaml                # Selected runtime configuration
└── scaffold.lock                # Managed paths and SHA-256 integrity hashes
```
