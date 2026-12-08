# Bug fix playbook

**You own the repro. Prove it fails, trace the cause, prove the fix.**

## Active skills (max 3)

- `debug`
- `tdd`
- `verify` (include when the bug hits a running app or UI)

## Flow

1. **Reproduce first (`planner` with `debug`).** Build a fast, deterministic command that fails on the exact reported symptom. Do not touch production code before that command goes red.
2. **Cut down and list hypotheses (`planner` with `debug`).** Strip the repro to load-bearing parts. List three to five falsifiable hypotheses and check sibling callers of the suspect function so none get left broken.
3. **Question the premise.** After two failed fix tries on the same check, or four edits to the same file, stop. Spawn a fresh planner with only the raw logs and repro output to challenge your assumption.
4. **Lock the regression test (`coder` with `tdd`).** Turn the minimal repro into a failing test at the real seam. Leave existing test assertions alone; if an old test contradicts the real requirement, stop, quote both to the user, and ask before changing the test.
5. **Fix the root cause (`coder`).** Apply the smallest fix at the shared cause. Watch both the regression test and the full original repro pass. Strip all temporary debug logs.
6. **Verify and review (`reviewer`).** On non-trivial fixes, run a fresh reviewer on the diff to confirm no assertions were weakened and no sibling callers were missed.

**Reply:** Name the root cause, the repro command, the regression test, the checks you ran, and any sibling callers updated.
