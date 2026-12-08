---
name: catchup
description: Build a short read-only status briefing since the user's last reply or across past sessions and repo records. Use when resuming work, returning after a long run, or catching up across branches and sessions.
license: MIT
---

# Catchup

Give the user a fast, read-only briefing so they can make the next call without digging through raw logs. Never edit tracked files, run migrations, or trigger side effects.

## Choose the scope

- **Since last message.** Use when the user returns to an active thread after multi-step or unattended work.
- **Cross-session.** Use when starting fresh and rebuilding context from transcripts, branches, issues, and repo docs.

## Since-last-message briefing

Strip internal tool retries and subagent chatter, and report only net changes. Split open items into two groups:

- **Human-owned calls.** Decisions on product behavior, trade-offs, risk, or external actions. Make each item decidable from your reply alone by stating the recommended pick with alternatives, the user-visible effect, direct evidence (command output, file links, or diff lines), and the risk if deferred or wrong.
- **Agent-owned work.** Remaining mechanical edits, tests, or follow-ups the agent can run without asking.

In CLI or terminal views, favor clickable file links and small Mermaid diagrams (at most 6 nodes) over walls of text.

## Cross-session reconstruction

Check local harness transcripts without assuming a single tool, skipping missing directories cleanly. Look in Antigravity `brain/*/transcript.jsonl` under the app data directory, Claude Code `~/.claude/projects/`, and Cursor `~/.cursor/projects/`. If no transcripts exist or are readable, fall back to `TASKS.md`, `CONTEXT.md`, changelogs, open pull requests and issues, and git history (only when git commands are allowed). Cap parallel read-only `planner` readers at 6 workers.

Before writing the summary, sweep open issues, pull request reviews, ADRs, CI or error logs, and `TASKS.md` to find what was already tried and reverted. Record dead ends and their reasons so nobody repeats them.

## Output format

Use four exact sections in every catchup reply:

1. **Capsule.** At most 5 bullets covering current state, main outcomes, and blockers.
2. **Threads.** One line per workstream tagged with exactly one status (`[merged]`, `[open]`, `[in-flight]`, `[uncommitted]`, `[reverted]`, or `[planned]`) and a file or pull request link.
3. **Open risks.** At most 5 bullets covering unverified paths, failing checks, reverted dead ends, and items waiting on approval.
4. **Next move.** One concrete next step labeled human-owned or agent-owned.

Separate verified facts from stale notes, and state where you looked for anything left unconfirmed. When writing an outgoing brief before closing a session, use optional skill `handoff` instead.
