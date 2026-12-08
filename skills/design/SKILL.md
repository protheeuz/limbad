---
name: design
description: Map callers, settle domain names, design deep modules at real seams, and trace data flow, failures, and dependencies before coding. Use before building features, refactoring modules, or reviewing architecture.
license: MIT
---

# Design

Read how the system actually works first, then draw a call graph and module seams that match the code you plan to write.

## Map callers before touching anything

1. Read `CONTEXT.md` and nearby ADRs when present so new names match local domain terms.
2. Find every caller, consumer, and shared helper touching the target area.
3. State what exists today and what breaks if interfaces shift. Never edit a shared module without mapping its callers first.

## Settle domain names

- Challenge fuzzy or overloaded nouns (like account, user, and tenant) and pick one canonical word per concept.
- Keep `CONTEXT.md` as a domain glossary free of implementation details.
- Write an ADR only when a choice is hard to reverse, surprising without context, and settles a real trade-off.

## Trace the ten-step call graph

Treat `A` (success output), `E` (typed failures), and `R` (required dependencies) as a language-agnostic model mapped onto your language's native style (`Result` or `Either`, typed exceptions with injected services, Go `(T, error)` with interfaces, Rust `Result<A, E>`, or Effect).

Walk all ten steps before coding. See [call-graph-flow.md](references/call-graph-flow.md) for layer error translation and inline exceptions:

1. **Shapes.** Name records, constrained IDs, state variants, and structured errors first.
2. **Happy path (`A`).** Trace the success flow from input to output before handling errors.
3. **Cardinality.** Mark every step as one-shot, stream over time, or time-bounded cache.
4. **Break points (`E`).** Mark every failure as Retry (transient), Escape hatch (defined fallback), or Die (bug or broken invariant).
5. **Dependencies (`R`).** List what each step needs and pass it in instead of reaching for globals.
6. **Boundary.** Parse and validate untrusted data once at the edge, then trust typed shapes inside.
7. **Outer behavior.** Wrap retries, timeouts, logging, and caching outside domain steps so the happy path stays readable.
8. **Resource scope.** Pair every open connection, file, timer, or subscription with guaranteed cleanup.
9. **Test seam.** Confirm you can swap `R` in tests without reshaping the graph.
10. **Code matches graph.** Keep happy-path flow (`A`) structurally separate from failure handling (`E`), and translate lower-layer errors at each boundary so raw storage or transport errors never leak up.

## Build deep modules and honest seams

Prefer deep modules (real capability behind a small interface) over pass-through wrappers:

- **Run the deletion test.** Imagine deleting the module. If complexity disappears, it was noise; if complexity scatters across callers, it earns its keep.
- **Earn every seam.** One adapter is a guess. Two real adapters, or a real I/O boundary swapped in tests, justify a seam.
- **Test the caller's interface.** Tests and callers cross the same public boundary. The sign your seam is wrong is mocking internals to make a test pass.
- **Design it twice.** On high-stakes interfaces, sketch two distinct shapes and compare caller simplicity, change locality, and testability before committing.
