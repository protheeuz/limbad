---
name: explain
description: Explain existing code from real files and history, trace subsystems, and build concrete mental models without editing anything. Use when asking how code works, why a design exists, or onboarding onto a subsystem.
license: MIT
---

# Explain

Answer from real source files and project records, never from guesses. Stay strictly read-only.

## Pick the mode

- **Rationale.** Use when the user asks why code, a constraint, or a workaround exists.
- **Walkthrough.** Use when the user asks how a module, request path, or subsystem works.
- **Teach.** Use when the user wants a mental model of an unfamiliar mechanism in this repo.

## Rationale mode

Never guess intent from code structure alone. Check evidence in this order:

1. Architecture decision records (`docs/adr/`), `CONTEXT.md`, design docs, and inline comments.
2. Regression tests, fixtures, and issue or pull request numbers named in comments.
3. Version control history (`git log`, blame, and pull request notes), only when git commands are allowed in the current session.

Mark what came from the record, what you inferred, and what the record leaves unanswered:

- **`[Recorded]`.** Directly backed by a doc, ADR, test, commit, or pull request, with the exact path, line, or commit ID.
- **`[Inferred]`.** Deduced from code, types, or callers without a written record, naming the exact evidence.
- **`[Missing from record]`.** Intent cannot be established from available files or history, listing every place you checked.

## Walkthrough mode

Match exploration depth to subsystem size. Trace a small module or single flow directly with symbol search and targeted reads. For a large cross-cutting subsystem, spawn 2 to 4 parallel read-only `planner` workers on distinct slices (entry points, domain state, storage and external calls, config and tests) and verify every cited line yourself.

Use four fixed sections:

1. **Overview.** One short paragraph naming what the subsystem owns and where its boundaries sit.
2. **Control and data flow.** Ordered steps from entry to exit, citing `path/to/file#L<start>-L<end>` on every step.
3. **Where things live.** Compact file map of entry points, core logic, storage adapters, and tests.
4. **Gotchas.** Non-obvious invariants, ordering rules, failure paths, and anything static reading could not confirm.

## Teach mode

Build intuition from live repository code instead of textbook essays. Open with one plain sentence defining the concept as used here, citing the exact file and symbol. Trace one real input or state change end to end with concrete values. When 3 or more moving parts interact, build 2 to 3 progressive `flowchart` or `sequenceDiagram` Mermaid blocks (at most 6 nodes each, punctuation labels quoted, readable in a terminal), adding one part per diagram. Skip filler like "Great question!", "It is easy to see", or restaurant analogies that do not match the code.

## Boundaries

Stay read-only, cite `path/to/file#L<start>-L<end>` for every claim about local code, and hand off external APIs or third-party specs to `research`.
