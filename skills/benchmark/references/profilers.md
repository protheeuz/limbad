# Profiler reference

Collect profiles in a separate, unreported run so profiler overhead never pollutes timed benchmark trials (Gate 1).

## macOS (`sample` and Instruments)

Sample a running PID for 10 seconds at 1ms intervals:

```bash
sample <pid> 10 1 -file /tmp/profile.txt
```

Record with Instruments CLI (`Time Profiler` or `Allocations`):

```bash
xcrun xctrace record --template 'Time Profiler' --output /tmp/run.trace --launch -- ./bin/target --bench
xcrun xctrace export --input /tmp/run.trace --toc
```

Run `pmset -g therm` before and after trials to catch thermal throttling.

## Linux (`perf` and `strace`)

Check hardware counters (IPC, cache misses, branch misses):

```bash
perf stat -r 5 -- ./bin/target --bench
```

Capture a call-graph CPU profile:

```bash
perf record -F 999 -g --call-graph dwarf -- ./bin/target --bench
perf report --stdio --no-children | head -n 40
```

Inspect syscall overhead:

```bash
strace -c -f -- ./bin/target --bench
```

## Flutter and Dart

Always measure in profile mode on a real target device, never debug mode:

```bash
flutter run --profile --trace-skia
```

Open Flutter DevTools Performance (frame chart, Impeller or Skia raster time, shader compilation) and CPU Profiler or Memory tabs in a separate profiling run.

Capture programmatic frame timings in a profile harness with `SchedulerBinding.instance.addTimingsCallback`. Record `FrameTiming.buildDuration`, `FrameTiming.rasterDuration`, and `FrameTiming.totalSpan`, then compute `p50`, `p95`, and `p99` after discarding initial warmup frames.

## Node.js, Bun, and V8

Collect Node.js CPU and heap profiles:

```bash
node --cpu-prof --cpu-prof-dir=/tmp/prof script.mjs
node --heap-prof --heap-prof-dir=/tmp/prof script.mjs
```

Trace GC pauses:

```bash
node --trace-gc script.mjs
```

Collect a Bun CPU profile:

```bash
bun --cpu-prof script.ts
```

Inspect `.cpuprofile` and `.heapprofile` files in Chrome DevTools Performance or Memory panels, or in speedscope.

## Cloudflare Workers

Separate Worker CPU time (isolate execution) from wall time (subrequest network wait).

For local profiling, run `wrangler dev --inspector-port 9229`, attach Chrome DevTools to `localhost:9229`, and record a CPU or heap profile under synthetic load.

For deployed Workers, inspect Workers Observability traces (invocation CPU time, subrequest spans, cold-start rate) and stream live logs with `wrangler tail --format json` in a separate observation pass.

## Load-generator sanity check

Before trusting server throughput numbers, check CPU on the load generator host and process (`top`, `pidstat`, or `Activity Monitor`). If the generator crosses 80% CPU or runs out of ephemeral ports, you are measuring the client, not the server.
