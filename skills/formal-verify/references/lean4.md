# Unbounded proofs in Lean 4

Use Lean 4 when bounded model checking falls short and you need a proof over all input sizes, such as parser round-trips, ledger conservation laws, state-machine soundness, or cryptographic invariants.

## Keep the verified core small

1. Extract the pure mathematical model of the algorithm or transition into a standalone Lean module with zero side effects.
2. Prove single-transition preservation lemmas first, then combine them into the top-level induction theorem over arbitrary trace lengths.
3. Pair executable definitions with `#eval` checks on concrete fixtures so the formal model stays aligned with runtime values.

## Block hidden proof escapes

A passing `lake build` proves nothing if a theorem leans on `sorry` or unchecked axioms:

1. Run `lake build` and confirm zero `declaration uses 'sorry'` warnings.
2. Add `#print axioms <TheoremName>` for every top-level theorem. Accept only standard axioms (`propext`, `Classical.choice`, `Quot.sound`), and flag any custom `axiom` in the report and in every Mermaid diagram.
3. Never weaken a theorem statement to make a proof pass without explicit operator sign-off.

## Sync and mutation checks

- Keep a sidecar manifest (`sync_commit` and SHA-256 digests of matching production files) next to the Lean package so code edits cannot leave proofs checking an old algorithm.
- Search callers and symbols whenever modeled types change to spot drift.
- Copy the model into a temporary directory or worktree, break one precondition or transition, confirm `lake build` fails on the theorem, and delete the temporary copy.
