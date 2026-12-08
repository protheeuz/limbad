# Ten-step call-graph flow

```text
Problem -> Call Graph -> (A, E, R)
                          |  |  |
                          |  |  +-- R: what each step needs (dependencies)
                          |  +----- E: where the graph can break (failures)
                          +-------- A: what flows through on success
```

`A`, `E`, and `R` are a language-agnostic model. Map them onto your stack's native style:

- **TypeScript.** `Effect<A, E, R>`, `Stream<A, E, R>`, or typed `Result<A, E>` with passed services.
- **Rust.** `Result<A, E>` with trait parameters and structs.
- **Go.** `(A, error)` with small interface parameters, `context.Context`, and `defer`.
- **Dart and Flutter.** Sealed result classes, typed failures, constructor-injected repositories, and `dispose()`.
- **Python.** Dataclasses, `Protocol` dependencies, explicit typed exceptions, and `with` blocks.

Draw the data flow as a call graph before writing code. If the finished code stops matching the graph, fix the design or the code.

## 1. Name the shapes

Define the nouns before drawing edges:

- **Records.** Domain entities moving through steps (`User`, `Order`, `Invoice`).
- **IDs.** Constrained or branded identifiers, never bare interchangeable strings where mix-ups cause bugs.
- **Variants.** Explicit states (`Pending`, `Active`, `Cancelled`, or `Continue`, `Finished`).
- **Errors.** Named, structured failure types carrying context, not ad-hoc strings.

## 2. Trace the happy path first

Map the success flow before thinking about failure handling:

```text
F1(input) -> F2(A1) -> F3(A2) -> output
```

Name what enters, what leaves, and what transforms at each step.

## 3. Mark cardinality

Classify every step into one of three shapes:

- **One-shot.** Runs once, produces one `A`, and finishes.
- **Many over time.** Emits values repeatedly (events, subscriptions, paginated pulls, chunked I/O).
- **Time-bounded.** Valid for a window; cache or deduplicate concurrent lookups explicitly.

## 4. Mark break points

Classify every failure point in `E` into one of three buckets:

- **Retry.** Transient external failure (timeout, rate limit, connection reset). Retry with bounded backoff and idempotency.
- **Escape hatch.** Recoverable failure with a defined alternative (fallback value, stale cache, safe default).
- **Die.** Programmer defect or broken invariant, not a domain error. Fail loudly instead of swallowing it.

Keep expected failures as typed values flowing through `E` until a layer retries, recovers, or translates them.

## 5. List dependencies

Declare what each step needs to run (database handle, clock, config, HTTP client, filesystem). Pass dependencies across seams so missing wiring fails at compile time or startup instead of hiding inside globals.

## 6. Validate once at the boundary

Find every entry point for untrusted input (HTTP payloads, CLI flags, environment variables, files, third-party APIs). Parse and validate once at the edge through one schema definition. Inside the core graph, trust validated types instead of re-checking nulls everywhere.

## 7. Wrap cross-cutting behavior outside

Attach retries, timeouts, structured logs, tracing, caching, and load limits as outer wrappers or middleware. Keep the domain path readable without tangling retry loops and timing code into core logic.

## 8. Scope every resource

Mark every step that opens a resource (database connections, file descriptors, sockets, timers, controllers, child processes, subscriptions). Pair every acquire with guaranteed cleanup (`defer`, `finally`, `using`, `with`, scoped lifecycle, or `dispose()`) so errors and cancellations never leak.

## 9. Swap dependencies to test the graph

Production and test runs execute the same call graph, `A`, and `E`. Only the adapters behind `R` swap out (in-memory fake, local test database, fixed clock). The sign a node hides dependencies or sits at the wrong seam is mocking half the app to test it.

## 10. Separate success from failures

Keep the linear happy path (`A`) visually separate from failure translation and recovery (`E`). Write the core body as a plain sequence of `A` steps, and handle, retry, or translate `E` at the outer boundary of the function or layer (`.pipe()`, boundary `catch`, `Result` combinator, or wrapper).

### Layer error translation

Each layer translates errors from the layer right below it into its own vocabulary before returning:

```text
Storage layer   ->  Domain layer      ->  Transport layer
E = SqlError        E = DatabaseError     E = AuthError
  | translate         | translate           | translate
DatabaseError       AuthError             HTTP or RPC error
```

Callers never inspect raw SQL errors or third-party transport exceptions from three layers down.

### One inline exception

When two calls inside one function need different failure rules (for example, call one aborts the whole operation while call two falls back to a default), handle the divergent call's failure inline right at that call site. An outer handler cannot tell which call produced a shared error type. Keep inline catches rare and explicit.
