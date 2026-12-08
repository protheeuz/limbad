# Autonomous playbook

**You own the boundaries. Freeze the contract, log every pass, stop on ambiguity.**

## Active skills (max 3)

- `campaign`
- `tdd`
- `verify`

## Flow

1. **Freeze the contract (`planner` with `campaign`).** Lock down a falsifiable done check, clear scope and budget, affected-scope checks, and verification commands before writing code. If a product call is missing and absent from repo docs, stop and report the blocker instead of guessing.
2. **Start the decision log (`campaign`).** Initialize the portable TSV log (`decision-log.mjs --start "<goal>"`) and keep a short gitignored checklist (for example, `TASKS.md`) so progress survives context compaction.
3. **Run risk-first slices (`coder` with `tdd`).** Tackle the riskiest unknown first, capture a red check before coding, and work one vertical slice at a time with format, typecheck, lint, and seam tests. Log every `VERIFIED`, `NOT VERIFIED`, `INCONCLUSIVE`, or `REVERTED` pass. After three consecutive reverts on one unit, or four failed edits on one file, stop patching, log `ESCALATED`, and replan or escalate.
4. **Stop for sign-off on hard boundaries.** Pause immediately when an existing test contradicts the spec, when an irreversible external action is needed (deploy, production database write or migration, force-push, deleting non-temp data, or sending external messages), or when verification lacks credentials or working external dependencies.
5. **Verify and hand off (`campaign`, `verify`, `reviewer`).** Run end-to-end verification, build a bounded `--digest` from the decision log, and pass the digest and diff to a fresh reviewer (never the author) before returning.

**Reply:** Share the bounded ledger digest, verified slices, exact check results, and any escalated or blocked items.
