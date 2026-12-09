# Verification skill upkeep pass

Feature maps rot the day the app ships a refactor. Run this periodic pass to keep a repo-local `verify-<app>` skill honest without mixing verification fixes into product code.

## Outcomes

Close every upkeep run with exactly one outcome:

- **clean.** Every feature passed source review and live execution with nothing worth changing. Open no PR.
- **changed.** One focused PR ships proven doc, feature-map, or harness-script fixes.
- **blocked.** Coverage could not finish or a proven fix could not be verified safely. Name the exact blocker.

## Hard scope fence

Only edit files inside the verification skill directory (`SKILL.md`, `features/`, and its own harness scripts). Never edit product code during upkeep. If the app no longer matches the map, classify it cleanly:

- **Doc drift.** App works, map is stale. Fix the map.
- **Harness gap.** App works, drive script or selector broke. Fix the script and re-drive live.
- **Product bug.** App behavior is genuinely broken. Record a concise bug report for the user and keep product fixes out of this pass.

## Six-step audit

1. **Locate the target skill.** Find the repo-local verification skill (under `.agents/skills/verify-*/`, `.claude/skills/verify-*/`, or `.cursor/skills/verify-*/`). If multiple exist, ask which one. If none exist, stop and create one with `verify`.
2. **Check index hygiene and git churn.** Reconcile the index file against actual files in `features/` (fix missing, dead, or duplicate entries). If `SKILL.md` records a `last-audited-commit` SHA, run `git log <sha>..HEAD --stat` to spot newly added user-facing surfaces missing from the map.
3. **Run a parallel source wave.** Spawn read-only subagents (one per feature file, capped at 6 at a time) to read the current product source, flag suspected drift with `file:line` citations, and return one tight live recipe. Children never edit files or launch the app.
4. **Reconcile recipes.** Merge overlapping recipes into the fewest app launches needed, spot-check cited drift, and list any newly discovered user-facing surfaces with concrete source paths.
5. **Run the live pass.** The coordinator owns all app driving, even when source looks clean. Exercise every feature at least once while holding three invariants:
   - **Health first.** Run `doctor` before the first drive, on each fresh session, and after any failed drive. If the UI or state wedges on a healthy process, reset to a clean state or relaunch instead of guessing.
   - **Evidence survives cleanup.** Confirm captured logs, screenshots, or outputs remain intact at their named path after every teardown.
   - **Zero leaked residue.** Clean up temp files, background processes, or test records from failed iterations before continuing and after the final re-proof.
   If a feature cannot be reached due to missing auth, entitlement, OS, or external state, mark it `verified-unreachable` with the exact prerequisite and route tried (omitting that prerequisite from the map counts as doc drift).
6. **Stamp and ship.** Update `last-audited-commit` in `verify-<app>/SKILL.md` to the verified commit SHA (leave it unchanged if `blocked`), re-drive any harness fix live, re-read every changed file, and keep scratch run notes uncommitted.
