---
name: verify-<app>
description: Boot, health-check, and verify <app> end to end against live runtime behavior before handoff. Use before finishing any UI, API, or runtime change in <app>.
license: MIT
---

# Verify <app>

Prove the built `<app>` works from the user's point of view before marking work done.

## Check build freshness (`doctor`)

Run these checks before testing so you never verify stale artifacts:

1. Check running processes and build timestamps against the current workspace revision.
2. Rebuild or restart `<app>` whenever source, schema, or environment config changed since the last build.
3. Confirm schema migrations and seed fixtures match the current branch.

## Isolate worktree ports and data

Derive an isolated port and temporary data directory per worktree so concurrent agents never collide:

```bash
PORT="${VERIFY_PORT:-$((4000 + ($(pwd | cksum | awk '{print $1}') % 1000)))}"
DATA_DIR="/tmp/verify-<app>-${PORT}"
```

Start `<app>` bound to `127.0.0.1:${PORT}` using `${DATA_DIR}` and stop background processes on exit.

## Wait for real readiness signals

Never use blind `sleep` loops. Poll an explicit readiness signal with a hard timeout:

- **HTTP readiness.** Poll `curl -fsS "http://127.0.0.1:${PORT}/health"`.
- **UI readiness.** Wait for a concrete heading, element, or network response.
- **CLI or job readiness.** Assert exit code and expected output or database row.

## Load one scoped feature map

Read only the feature map matching your diff under `features/<area>.md` (each uses the four sections `Sub-features`, `How to get to it (user POV)`, `Driving it`, and `Gotchas`).

When verification exposes a new auth step, seed requirement, or selector change, update that feature map in the same session.
