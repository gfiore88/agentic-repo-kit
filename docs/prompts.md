# Prompts for everyday work

Knowledge synthesis, product discovery, architectural reasoning, and run analysis happen directly inside your coding chatbot session:

## Ingest Project Knowledge

Place raw documentation, notes, or transcripts in `docs/raw/`, then ask your agent:

```text
Use the knowledge-curator to ingest docs/raw/system-architecture.md.
Update every affected wiki page, index.md, and log.md; surface contradictions and open questions.
```

## Query Project Memory

Ask your agent to synthesize information from the living wiki:

```text
Using the project wiki and cited raw sources, explain the current authentication flow.
If the synthesis is durable and new, record it in the wiki and update index.md and log.md.
```

## Start a Governed Development Task

Enforce architectural decisions before writing application code:

```text
Start the task "Add Stripe Webhook Handling" using the governed task lifecycle.
Create the mandatory task ADR with the official skill and wait for my approval before implementation.
Create a PRD first if important product decisions are still unresolved.
```

## Ship a Small Task Through the Low-Risk Tier

Let small, low-risk work proceed without an approval stop, then review it:

```text
Fix the date padding bug in src/date.js.
If the task qualifies for the low-risk tier, use it and ask me to review the ADR afterwards;
otherwise create the task ADR and wait for my approval.
```

When you are ready to review, name the task explicitly. The agent records your words with `adr review`, and a vague reply such as "ok" leaves the review pending:

```text
Approve ADR-0008 "Fix date formatting".
```

## Review Run & Self-Anneal

Safely optimize agent instructions after completing complex tasks:

```text
The task is complete and validated. Run the governed self-annealing review using observable evidence.
If this is an Agent Method problem, hand the diagnosis to directive-diff-author and create a PENDING proposal.
Do not modify the directive directly.
```
