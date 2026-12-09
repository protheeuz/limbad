---
name: ripples
description: Find what a diff or change can quietly break outside its own files, beyond what grep catches, and prove the load-bearing safety bet by running real code. Use when checking blast radius, risky refactors, schema or contract edits, or small diffs you do not trust yet.
license: MIT
---

# Ripples

Grep finds callers. Grep misses everything that actually pages you at 3am. Do not hand back a soothing essay about why a diff looks fine. Find the one load-bearing fact the change bets on and prove it with running code.

## Five-rung proof ladder

Push every safety-critical claim as far down this ladder as is cheap, and state which rung you actually reached:

1. **You said so.** Worth nothing on its own.
2. **You pointed at a line.** Real `file:line` or the pinned dependency's own source.
3. **You traced the path.** Walked inputs, ordering, and state transitions step by step.
4. **You ran a probe.** A small script or test calling the real code that fails loud if your bet is wrong.
5. **You hit the live surface.** Reproduced against the real app, database, queue, or wire consumer.

If the diff touches a one-way door (database schema, persistent local storage, wire JSON or binary format, auth or RLS policy, or a public contract), Rung 2 or 3 is not enough. Reach Rung 4 or mark the bet `unproven` and block merge.

## Where grep goes blind

Skip listing obvious symbol callers you can find in two seconds. Look where text search stops:

- **Wire and storage shapes.** API payloads, DB columns, nullability, enum values, cache key versions, local disk files, and other languages reading the same bytes.
- **Timing and lifecycle.** Async ordering, teardown and unmount sequences, retries, partial failures, background jobs, and stale in-flight requests.
- **Upstream and downstream hops.** Pinned third-party library source (never guess from memory), feature flags, environment config, and consumers two or three hops downstream.

## Flow

1. **Read the full change.** Inspect the diff, commit messages, and behavior that shifted quietly without changing a signature.
2. **Name the one load-bearing bet.** Most scary diffs rest on a single assumption (for example, "this cleanup only touches closed sessions"). Focus your effort there instead of padding a list of hypotheticals.
3. **Trace non-grep seams.** Inspect the wire formats, storage layers, lifecycle hooks, and pinned library source that touch that bet. Stop at concrete boundaries rather than wandering the whole repo.
4. **Prove the bet with code.** Write a minimal probe script or test importing the real code, run it, and record the verbatim output. Delete throwaway probe scripts afterward, or keep a failing probe as a real regression test.
5. **Score risks honestly.** Separate confirmed risks (likelihood, real impact, `file:line`, and proof) from cleared checks (what you inspected and why it holds). A search that returns zero hits is still a fact worth stating.

## Reply

- **What actually changed.** Including quiet behavioral shifts outside the signature.
- **Load-bearing bet.** The bet, the rung reached (1 to 5), and verbatim proof output (or `unproven`).
- **Confirmed risks.** Breakage path, `file:line`, likelihood, impact, and proof.
- **Cleared.** What you checked and why it is safe.
- **Cheapest merge check.** The smallest test or probe that locks down the real risk before merging.
