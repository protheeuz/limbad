---
name: autopsy
description: Diagnose live slowdowns, leaks, hangs, or existing CPU profiles, heap snapshots, traces, and crash dumps by querying reduced artifacts in subagents before attributing the root frame in source. Use when given a trace, heap snapshot, crash dump, or misbehaving live process.
license: MIT
---

# Autopsy

Cut open a live misbehaving process or a dead trace file. Query the real artifact instead of guessing from source or dumping megabytes of raw JSON into your context.

## 1. Pick live or dead mode

- **Live process.** Capture a real signal on the matching surface first: a CPU profile for a spinning process, a heap snapshot for a leak, a frame or UI trace for jank, a spindump for a hang, or `EXPLAIN ANALYZE` for a slow query. See `skills/benchmark/references/profilers.md` for OS-specific commands.
- **Dead artifact.** Treat an existing `.cpuprofile`, `.heapsnapshot`, `.json.gz`, crash log, or spindump as a fixed dataset. Inspect what you already have instead of demanding a rerun first.

## 2. Keep raw dumps out of the main thread

Large traces, heap snapshots, and crash logs destroy main-thread context fast. Never paste or read megabyte artifacts straight into the main session. Spawn a read-only subagent or run a short local script to parse and shrink the artifact, and return only the reduced numbers and frame paths.

## 3. Make the artifact queryable before reading

Do not scroll raw trace blobs by eye. Transform the artifact into a shape you can query cleanly:

- Load samples, frames, events, or heap retainer nodes into a scratch SQLite database or run a small Node or Python aggregation script.
- Query for top self-time and total-time frames, allocation bursts, GC root retainer chains, lock holders, or blocked thread wait reasons.
- When you have a before and after capture, diff the two datasets directly instead of eyeballing each side separately.

## 4. Map frames to source and test causality

1. Resolve every hot frame or retainer to exact `file:symbol:line`. An unresolved or minified frame is not a diagnosis; load the source map or debug symbols, or state plainly that the artifact lacks them.
2. For a **live** process, confirm the mechanism cheaply before designing a fix (targeted instrumentation, a live eval probe, or toggling the suspect path in isolation).
3. For a **dead** artifact without a paired capture or live proof, mark the finding `strongest hypothesis` rather than `confirmed root cause`.

## 5. Diagnosis only, no sneaky fixes

Autopsy stops at a cited diagnosis. Do not edit product code during the pass, and delete scratch SQLite files or throwaway parser scripts while keeping the original artifact path intact. Hand the diagnosis to `debug` for a fix or `benchmark` for performance tuning.

## Reply

- **Mode and artifact.** `live` or `dead`, artifact format, and saved path.
- **Query method.** How you reduced and queried the artifact.
- **Smoking gun.** Exact `file:symbol:line`, retainer chain or wait reason, and key numbers.
- **Confidence.** `confirmed` (with live probe or paired diff) or `strongest hypothesis`.
- **Next handoff.** Recommended next skill (`debug` or `benchmark`) and starting point.
