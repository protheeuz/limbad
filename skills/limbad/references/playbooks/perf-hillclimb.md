# Performance playbook

**You own the baseline. Measure before, isolate one change, measure after.**

## Active skills (max 3)

- `benchmark`
- `debug`
- `build`

## Flow

1. **Define the claim and harness (`planner` with `benchmark`).** Write the exact performance claim, pick one metric (p95 latency, peak RSS, frame time, or query duration), read the benchmark script, and confirm realistic load before editing. Never optimize from a hunch.
2. **Capture the baseline and profile (`coder` with `benchmark`).** Run at least five interleaved baseline and candidate trials covering all eight `benchmark` gates to record `p50`, `p95`, `p99`, spread or IQR, and the environment stamp. Collect a separate unreported profile (flamegraph, CPU profile, heap snapshot, or `EXPLAIN ANALYZE`) to name the bottleneck limiter.
3. **Test one change at a time (`coder` with `build`).** Change one thing per pass, re-run the exact benchmark plus correctness and work checks (Gates 4 and 7), keep the edit only when the gain beats noise and output stays identical, and revert misses at once.
4. **Question the premise (`debug`).** If two small tweaks each yield under 5% end-to-end gain, stop micro-tuning and inspect data structures, query cardinality, caching boundaries, or I/O batching.
5. **Audit the final run (`benchmark` and `reviewer`).** Run the final interleaved comparison on a clean release or profile build. Force `inconclusive` if any mandatory gate failed.

**Reply:** Report the claim verdict, before and after distributions, end-to-end `%` effect, named bottleneck limiter, and any memory or complexity trade-off.
