---
name: handoff
description: Compact the current working session into a short handoff brief so a fresh agent can resume without reading the old transcript. Use when switching sessions, handing off unfinished work, or nearing context limits.
license: MIT
---

# Handoff

Write a short, self-contained brief so the next agent can pick up the task immediately without replaying the old transcript.

## Where to save it

Write the handoff file outside the repository (for example `/tmp/handoff-<slug>-<date>.md`) unless the user asks for a workspace path or an inline reply, and print the saved path.

## Brief template

```markdown
# Handoff: <Short task title>

**Goal:** One sentence stating what done looks like.
**Branch and base:** Current branch, base ref, and dirty file summary without full diffs.

## Completed and verified
- Change made, exact verification command run, and observed result.

## Remaining steps
1. Next concrete step with exact target files or interfaces.
2. Follow-up step.

## Decisions and constraints
- Settled user choices and non-negotiable rules, linked to specs, ADRs, or issues.

## Blockers and unconfirmed claims
- Open blockers, failing checks with exact error snippets, and anything left unconfirmed.

## Suggested skills
- List 1 to 3 Limbad skills the next session should load first.
```

## Rules

- Link to specs, ADRs, issues, commits, and plans by path or URL instead of copying their contents.
- Redact every secret, API token, password, private URL, and piece of personal data.
- Never report a check as passing unless you ran it after the latest edit and saw it pass.
- When the user gives focus instructions for the next session, shape `Remaining steps` around that focus.
