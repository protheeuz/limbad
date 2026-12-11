---
name: garden
description: Run a periodic codebase gardening pass across the six deterministic layers and agent prose to pull lint suppressions, dead paths, unguarded bugs, and stale docs, turning each weed into a code check. Use when running /garden for recurring repo hygiene.
disable-model-invocation: true
license: MIT
---

# Garden

Agents copy what already exists in the repo. Pull codebase weeds on a schedule and turn each weed into a type, lint rule, or test so it cannot grow back.

## 1. Scan first with zero LLM tokens

Run the deterministic scanner before reading files by hand:

```bash
node scripts/garden-scan.mjs --target .
```

If the repo keeps a baseline snapshot, pass `--baseline <path>` to see which counters rose since the last pass.

## 2. Audit across the seven layers

Group scan findings by layer, highest leverage first:

1. **Codebase shape.** Dead modules, pass-through wrappers, duplicate source-of-truth lists, and footgun APIs agents keep misusing.
2. **Static analysis.** Lint or type suppressions (`// ignore:`, `@ts-ignore`, `eslint-disable`, `noqa`, `#[allow]`) and prose rules that belong in a compiler or lint check.
3. **Testing.** Recent `fix` commits lacking regression or property tests, plus skipped or focused tests left behind.
4. **Invariants and runtime.** High-risk state machines, concurrency paths, or outbound calls missing assertions, timeouts, or formal checks.
5. **Feedback loop.** Slow or flaky CI gates and stale repo-local `verify-<app>` feature maps (`verify` upkeep pass).
6. **Agent prose.** Oversized `AGENTS.md`, `CONTEXT.md`, or unused skills that restate what code checks already enforce.

On large repos, fan out up to three read-only explorers (shape and suppressions; recent fixes and test gaps; prose and verify-map drift) so main context stays tight.

## 3. Pick at most three high-leverage cuts

Never turn a gardening pass into a giant product rewrite. Rank weeds by leverage (one check preventing a recurring bug class) and cap the pass at 1 to 3 small, independent improvements. Confirm the selection with the user during interactive runs.

## 4. Pull the weed and plant the check

Follow `correct` for every cut:

- Verify each new type, lint rule, or behavior test fails on a real violation first, then apply the fix.
- Delete any `AGENTS.md` bullet or doc paragraph replaced by the new check.
- Never silence a failure by adding a new lint suppression, weakening an assertion, or altering product behavior.

## 5. Verify before and after numbers cleanly

Re-run `node scripts/garden-scan.mjs --target .` and confirm suppressions, skipped tests, unlinked TODOs, and prose bytes dropped or stayed flat. Have a fresh `reviewer` inspect the diff and full repo checks. Always ship gardening changes in their own PR, separate from product feature PRs.

## Reply

- **Before and after scan table.** Prose bytes, suppressions, skipped tests, and unlinked TODOs.
- **Weeds pulled and checks added.** Exact files, enforcers added, and deleted prose.
- **Verification.** Commands run with exit codes.
- **Backlog.** Remaining weeds ranked for the next gardening pass.
