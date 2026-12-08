# Stateful property-based testing

Start here when the code runs in-process and the main risk sits in multi-step API sequences, caches, outbox queues, ledgers, or parser round-trips.

## Model-based testing steps

1. **Reference model.** Write a tiny in-memory map, set, or list that expresses ideal behavior without production complexity.
2. **Command set.** Define 3 to 8 operations mirroring live entry points, such as `enqueue`, `ack`, `retry`, `crashAndReload`, and `compact`.
3. **Preconditions and transitions.** Guard a command against invalid states only when the real API enforces the same guard. Otherwise let bad inputs run and assert structured rejection.
4. **Postcondition invariants.** After every step, compare observable system state against the reference model alongside conservation laws (debits equal credits, zero duplicate deliveries, monotonic sequence numbers).
5. **Shrinking.** Let the runner shrink failing traces to a minimal 2 to 5 step reproduction, then save that exact trace as a deterministic unit test.

## Tools by language

| Language | Tool | Notes |
| :--- | :--- | :--- |
| TypeScript and JavaScript | `fast-check` (`fc.commands` with `fc.modelRun` or `fc.asyncModelRun`) | Supports async interleavings with `fc.scheduler()`. |
| Python | `hypothesis` (`RuleBasedStateMachine`) | Built-in shrinking and saved failing-example database. |
| Rust | `proptest` (`proptest-state-machine`) or `bolero` | Pairs cleanly with fuzzing and Miri for unsafe code. |
| Go | `pgregory.net/rapid` (`rapid.StateMachine`) | Low-boilerplate state-machine testing. |
| Dart and Flutter | `glados` or a seeded command loop | Runs pure logic without widget overhead. |

## Verification checklist

- Print a deterministic seed on CI failure so any failing run replays on demand.
- Inspect command execution counts so an overly tight precondition never hides an untested command.
- Break one invariant in a temporary copy or worktree and confirm the property test catches it within a normal run budget, then delete the copy.
