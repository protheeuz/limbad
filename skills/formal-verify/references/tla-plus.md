# Model checking with TLA+ and Quint

Use TLA+ with TLC, or Quint, when bugs hide in concurrent interleavings, retries, partial failures, crash recovery, or distributed transitions that random tests miss.

## Minimal spec layout

Keep the first model small enough to finish in seconds:

1. **Variables.** Declare only the state that affects the invariant, such as `outbox`, `inFlight`, `acked`, and `serverLog`.
2. **`TypeOK`.** Constrain every variable's domain so modeling typos fail fast.
3. **`Init` and `Next`.** Write one named action per real code transition (`send`, `timeout`, `retry`, `crash`, `ack`, `reorder`).
4. **Safety invariants (`[]Inv`).** State what must never happen, such as lost acknowledged writes, double charges, or broken mutual exclusion.
5. **Liveness (`<>Done`).** Add weak fairness (`WF_vars(Action)`) only after safety passes, so you can catch retry livelocks.

## Bound state space and check coverage

- Start with tiny finite bounds, such as 2 clients, 2 items, and at most 2 retries. Most protocol bugs appear within small bounds.
- Use symmetry sets when client IDs are interchangeable to shrink the state graph.
- Run TLC with `-coverage 1`, or inspect Quint trace statistics. Any action with 0 executions points to an unreachable guard or modeling bug.

## Run and sync with code

- Run TLC via `tlc -workers auto -coverage 1 -deadlock Spec.tla`, removing `-deadlock` when termination is invalid.
- Run Quint via `quint verify --invariant=inv Spec.qnt` or `quint run --invariant=inv Spec.qnt`.
- Keep a sidecar JSON manifest (`sync_commit` and SHA-256 digests of modeled files) beside the spec. Search callers of modeled state before re-running after edits so new writers do not escape the model.

## Replay counterexamples and test the check

Translate every TLC or Quint counterexample trace step by step into an automated test against live code. Prove the spec catches defects by breaking one safety guard in a temporary isolated directory or worktree, confirming the checker emits a counterexample, and deleting the temporary copy.
