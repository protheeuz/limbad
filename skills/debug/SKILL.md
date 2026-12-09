---
name: debug
description: Find the root cause of bugs, flakes, and slowdowns with a fast failing repro, minimal inputs, ranked hypotheses, premise resets, and a regression test. Use when code fails, throws, flakes, or regresses.
license: MIT
---

# Debug

Prove the bug fails, trace the cause with falsifiable checks, then prove the fix. Never patch code from a guess before reproducing the exact symptom.

## 1. Build a fast repro

Do not speculate over source files until one fast command reliably fails with the reported symptom. Try in order:

1. A failing test at the real seam (unit, integration, or end-to-end).
2. An HTTP or CLI script against a local server or fixture input.
3. A headless browser script checking DOM, console, or network state.
4. A trace replay, minimal harness, property loop, or `git bisect run`.
5. For manual UI steps only, copy and edit [scripts/hitl-loop.template.sh](scripts/hitl-loop.template.sh).

Tighten the command until it finishes in seconds and fails reliably. For flakes, raise concurrency or loop 100 times until the failure shows up on demand. If you cannot build a repro, stop, list what you tried, and ask for logs, fixtures, or environment access.

## 2. Reproduce and strip down

Run the repro and verify it shows the user's exact symptom. Cut inputs, flags, callers, and setup one piece at a time, re-running after each cut, until every remaining piece is needed to trigger the failure.

## 3. Rank falsifiable hypotheses

Write three to five ranked hypotheses before changing code:

> If `<cause>` holds, changing X clears the symptom or changing Y makes it worse.

Share the ranked list when the user is present. Start with rank one when running unattended.

## 4. Question the premise

After two failed fix tries on the same check, or four edits to the same file, stop patching. Your model is wrong.

Spawn a fresh `planner` with only the raw error, the repro command, and the original requirement. Check the assumed cause, layer, config, stale build output, and test setup before writing another line.

## 5. Measure one hypothesis at a time

Probe one theory per pass. Prefer a debugger or targeted boundary logs over wide dumps.

- Prefix every temporary log with a unique tag like `[DEBUG-a4f2]` so one grep finds them all.
- For slowdowns, leaks, hangs, or existing `.cpuprofile`, `.heapsnapshot`, or trace files, switch to `autopsy` so large artifacts get queried in a subagent instead of flooding the main context.

## 6. Fix, lock the seam, and clean up

1. Inspect every caller of the buggy function so sibling callers get the shared root fix.
2. Turn the minimal repro into a failing regression test at the real seam without weakening any existing assertion. If no clean seam exists, state that explicitly.
3. Apply the smallest root-cause fix and confirm both the regression test and the full original repro pass.
4. Delete every `[DEBUG-...]` log and throwaway script. State the proven root cause in your handoff; if this bug class happened twice, run `correct`.
