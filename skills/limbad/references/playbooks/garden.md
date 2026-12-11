# Garden playbook

**You own repo health. Scan first, pull at most three high-leverage weeds, plant a mechanical check for each one, and prove the numbers improved.**

## Active skills (max 3)

- `garden`
- `correct`
- `review` (swap in `fanout` for three read-only explorers on large repositories)

## Flow

1. **Run the deterministic scan (`planner` with `garden`).** Run `node scripts/garden-scan.mjs --target .` (with `--baseline` when present) so prose weight, lint suppressions, skipped tests, unlinked TODOs, and recent `fix` commits come from code instead of guesses.
2. **Triage across the seven layers (`planner`).** On large repos, launch up to three read-only explorers in parallel: shape and suppressions (layers 1 and 2), recent bug commits and missing tests or invariants (layers 3 to 5), and prose weight plus `verify` feature-map drift (layers 6 and 7). Pick at most three small, high-leverage improvements and get operator sign-off when interactive.
3. **Pull weeds and plant checks (`coder` with `correct`).** For each item, add the type, lint rule, guard test, or regression test, prove it fails on the real violation, fix the code, and delete any superseded prose from `AGENTS.md` or docs. Never add new lint suppressions or sneak product feature changes into a gardening diff.
4. **Verify before and after numbers (`reviewer` with `review`).** Re-run `node scripts/garden-scan.mjs --target .` plus the repo's full static and test gates. Have a fresh clean-context reviewer confirm zero behavior regressions and lower or flat weed counts.
5. **Ship separately.** Keep gardening commits in a dedicated PR, never bundled inside product feature work.

**Reply:** Share the before and after scan scorecard, each weed removed with its new mechanical check, deleted prose, verification results, and the remaining backlog.
