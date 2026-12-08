---
name: formal-verify
description: Check high-risk protocols, state machines, and ledgers with stateful property tests, TLA+, Quint, Z3, or Lean 4, syncing models to code and validating checks with isolated mutations. Use when verifying concurrency, sync engines, state machines, parsers, ledgers, or unsafe boundaries.
disable-model-invocation: true
license: MIT
---

# Formal verify

Reach for formal checks only where ordinary tests miss subtle interleavings or broken invariants. Keep every spec tied directly to live code.

## Refuse routine work

Use formal checks for concurrency and locks, offline sync and outbox protocols, multi-step state machines, parsers and serializers, financial or quota ledgers, idempotency, and unsafe memory or FFI boundaries. Refuse them for routine CRUD handlers, UI layout, styling, copy edits, or simple glue code, and use `tdd` instead.

## Pick the lightest engine

Choose the smallest tool that answers the exact safety or liveness question:

| Question | Engine | Guide |
| :--- | :--- | :--- |
| Multi-step API or state-machine commands against live code | Stateful property tests | [stateful-pbt.md](references/stateful-pbt.md) |
| Concurrent interleavings, retries, crashes, or deadlocks | TLA+ with TLC, or Quint | [tla-plus.md](references/tla-plus.md) |
| Constraint solving, scheduling, or policy equivalence | Z3 SMT solver | Inline script with a pinned seed |
| Unbounded algebraic, parser, or protocol proofs | Lean 4 | [lean4.md](references/lean4.md) |

Store a small sidecar manifest next to each spec recording `sync_commit` and SHA-256 digests of every modeled source file so later runs spot drift.

## Sync models before re-running

Never trust a stale spec after code edits:

1. Compare the sidecar manifest (`sync_commit` and SHA-256 digests) against the current source files.
2. Search symbols and callers for modeled state types, tables, and locks to find new writers added outside the original files.
3. Update the model from live code before running the checker or prover. When code violates an invariant, keep the invariant strict and fix the code.

## Draw honest diagrams

When projecting a model into `stateDiagram-v2` or `flowchart` Mermaid blocks for review, cap each diagram at 20 transitions and split larger models by concern. Never hide failing paths, deadlocks, counterexample states, `sorry` placeholders, or custom axioms. Label every unproven assumption right on the diagram.

## Prove the check can fail

A green spec means nothing until you watch it catch a real break:

1. Copy the code or spec into a temporary worktree or directory, never mutating the live working tree.
2. Break one invariant on purpose (drop a lock check, allow a double-spend, or bypass a guard) and confirm the checker or property test fails.
3. Delete the temporary copy once the failure output is recorded.
4. Translate every counterexample trace from a checker or solver into an automated regression test against live code using `tdd` before closing the fix.
