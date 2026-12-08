---
name: fanout
description: Run parallel workers across Slice, Race, and Graft patterns with disjoint write ownership, automated pre-filtering, blinded judging, and strict evidence checks. Use when splitting independent work streams or comparing competing designs on hard-to-reverse changes.
disable-model-invocation: true
license: MIT
---

# Fanout

Spawn parallel workers only when independence or design risk pays for the coordination cost. Never run more than 6 active workers at once.

## When to stay single-threaded

Refuse parallel fanout and work sequentially when any of these hold:

- Edits touch shared mutable files, lockfiles, migrations, or interfaces coupled to earlier steps.
- The brief lacks clear file boundaries or concrete pass and fail checks.
- Only 1 or 2 small modules need changes, where a warm single session is faster and cheaper.

## Choose one pattern

### Slice

Split independent read or write tasks across 2 to 6 workers. Assign read-only workers non-overlapping subsystems, docs, or review angles on the shared tree. Give write workers strict disjoint file ownership inside isolated worktrees or checkouts so no two writers touch the same file. Merge edits into the main workspace and re-run verification before deleting worktrees.

### Race

Give 2 or 3 isolated workers the exact same self-contained brief in separate worktrees or temporary directories, and pick the selection rule up front:

- **`first-pass`.** Accept the first candidate whose automated checks all pass.
- **`rank-all`.** Wait for all workers, score surviving outputs against explicit criteria, and pick the top one.
- **`best-of`.** Run 3 tries on a flaky or high-variance task and keep the cleanest verified diff.

### Graft

Reserve Graft for hard-to-reverse architectures:

1. Build 2 or 3 competing prototypes in isolated directories or worktrees from the exact same brief.
2. Run compile, typecheck, lint, and tests on every prototype first, and drop broken candidates before review.
3. Strip worker identities, shuffle survivors as `Candidate A`, `Candidate B`, and `Candidate C`, and have a fresh `reviewer` score them against the brief.
4. Pick the cleanest extensible base, graft 1 or 2 stronger ideas from the runners-up into one coherent design, and re-run full verification.
5. Stop if candidates diverge wildly on core requirements. The brief was under-specified, so reframe with `frame` or `grill` instead of averaging incompatible designs.

## Require proof from every worker

Pair every worker kickoff with `skills/limbad/references/worker.md`. Pin target revisions or file paths, owned write scope, exact verification commands, and measurement rules in the brief. Every worker must return `PASS`, `ISSUES`, or `BLOCKED`, with exact file and line citations and verbatim command output. If a worker claims `PASS` without pinned files, commands run, and observed output, drop the report and respawn once. If the respawn omits proof as well, record `GAP` and never treat it as `PASS`.
