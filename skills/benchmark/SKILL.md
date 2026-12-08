---
name: benchmark
description: Design, run, and audit performance tests with eight checks before reporting latency, throughput, memory, or speedup numbers. Use when benchmarking, comparing speed, or auditing timing claims.
license: MIT
---

# Benchmark

Treat every performance number as a claim you have to try to break. Run these gates before publishing any latency, throughput, memory, or speedup result.

## Before you run timed trials

Write three items down first:

1. **Exact claim.** Name the workload, metric, baseline, candidate, and hardware environment.
2. **Script audit.** Read the entire harness and setup code; confirm inputs match real cardinality and payload shapes.
3. **Realistic load.** Confirm concurrency, dataset size, and cold and warm cache rules match real use.

## Eight falsification gates

Check all eight before claiming a result. See [references/profilers.md](references/profilers.md) for profiler commands.

| # | Gate | What to prove |
| :--- | :--- | :--- |
| 1 | **Why not double?** | Profile in a separate unreported run to name the bottleneck limiter, and check that the load generator is not saturated. |
| 2 | **Was it tuned?** | Confirm release or production build flags, matching JIT or AOT mode, and identical cache and pool warming on baseline and candidate. |
| 3 | **Hardware limits?** | Sanity-check throughput and speedup against Amdahl's law plus CPU, RAM, disk, and network ceilings. |
| 4 | **Zero silent errors?** | Count HTTP, IPC, and query errors and check output equivalence. Fast broken code does not count. |
| 5 | **Reproducible?** | Run at least 5 interleaved baseline and candidate trials. Report median and spread or IQR, never a bare mean. |
| 6 | **End-to-end weight?** | Express any micro-benchmark gain as `%` of real user or request latency. |
| 7 | **Did the work happen?** | Rule out dead-code elimination, undrained lazy iterators or streams, unawaited futures or promises, and unintended cache hits. |
| 8 | **Tail and drift?** | Discard warmup runs; report `p50`, `p95`, and `p99`; check GC or thermal drift; stamp commit and hardware. |

## Single-run ballpark exception

Use one run only for quick directional sizing during early exploration:

- Keep Gate 4 (zero errors and output equivalence) and Gate 7 (real work ran) mandatory.
- Prefix every number with `[Ballpark, 1 run]` and list which gates you skipped.
- Never use a ballpark run to pick between designs or claim a speedup in a PR, doc, or report.

## Verdict and report

Force the verdict to `inconclusive` whenever the bottleneck limiter is unnamed (Gate 1), either side ran untuned or with mismatched flags (Gate 2), Gate 4 or 7 was skipped, or interleaved spreads overlap so the distributions cannot be separated.

Include five fields in every full report:

- **Claim and verdict.** Exact claim sentence plus `confirmed`, `refuted`, or `inconclusive`.
- **Environment stamp.** Commit or revision, build mode, OS, CPU, RAM, runtime version, and dataset size.
- **Results table.** `p50`, `p95`, `p99`, spread or IQR across at least five interleaved runs, error count, and end-to-end `%` effect.
- **Bottleneck limiter.** Named resource or hot frame from the separate profile run.
- **Gate exceptions.** Any weakened or skipped gate, or `None`.
