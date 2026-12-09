---
name: poke
description: Run an adversarial pass trying to break a diff or design, keeping only failures proven by an independent command run in an isolated worktree. Use when running /poke to stress-test a risky diff, migration, or contested design before shipping.
disable-model-invocation: true
license: MIT
---

# Poke

Try to break the change before users do. A complaint only survives when a real run proves it. No style nits, no theoretical warnings, and no fixes applied to the branch.

## 1. Lock scope and intent

1. Pin the exact scope: what the user named, or `git diff <base>...HEAD` plus any uncommitted working-tree edits.
2. Restate the real intent in three plain lines from the commits, spec, and prompt. If the intent is ambiguous, stop and ask the user before spawning adversaries.

## 2. Scale the attack cleanly

Match adversary count to blast risk instead of burning worktrees on tiny diffs:

- **Focused diff.** Spawn 1 fresh adversary in an isolated worktree or temporary copy with the exact scope (including uncommitted edits).
- **High-risk diff or contested design.** For migrations, auth, concurrency, parsers, core contracts, or large refactors, fan out 2 or 3 fresh adversaries in parallel via `fanout`, using different model tiers or vendors when your harness supports them.

## 3. Brief every adversary (proof or silence)

Pair the kickoff with `skills/limbad/references/worker.md` and give each adversary the scope, the restated intent, and one rule:

> Break this change. Prove every finding with a real run against the actual code: a failing test, a minimal repro script, or raw command output showing the broken behavior. For a design doc or plan, run a quick prototype or probe against the live tree. Leave out style, naming, cleanup opinions, and hypothetical risks that need a future change to fail. "No holes found" is a valid answer.

## 4. Keep the sandbox clean

- Run every adversary inside an isolated worktree or temporary directory. Never mutate the main working tree during `/poke`.
- Never hit production services, live third-party endpoints, or shared remote databases to force a failure.
- Remove throwaway worktrees and temporary probes after verification finishes.

## 5. Re-run and filter ruthlessly

Never trust an adversary's report on faith. The coordinator independently re-runs every reported command in a clean worktree:

- Keep a finding only when your own run reproduces the failure and the failure actually breaks the stated intent.
- Re-run concurrency or timing repros three times and tag each surviving hole as `reproducible` or `flaky`.
- Merge duplicate findings that share one root cause, and discard everything else with a short reason.

## Reply

- **Intent.** Your three-line restatement.
- **Verified holes.** For each survivor: exact command, raw failure output, violated intent, `reproducible` or `flaky`, and which adversary found it. Write `No holes found` when nothing survives.
- **Dropped.** Count and brief reason for discarded claims per adversary.
