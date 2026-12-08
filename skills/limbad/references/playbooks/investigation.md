# Investigation playbook

**You own the verdict. Check primary sources, separate facts from guesses.**

## Active skills (max 3)

- `research`
- `design`

## Flow

1. **Pin the question (`planner`).** State the exact question, the decision it informs, and what counts as primary evidence.
2. **Read-only inspection (`planner` and fresh workers).** Inspect a narrow single-module question directly in the current session. For a cross-cutting audit or external survey, spawn two to four read-only workers using [worker.md](../worker.md), each assigned a distinct subsystem or primary source.
3. **Check primary sources (`research`).** Verify every claim against source code, official docs, RFCs, or live schema output. Never treat blog posts or memory as proof.
4. **Verify worker claims (`planner`).** Cross-check every worker report against actual file paths, line numbers, or canonical URLs before accepting it.
5. **Record the verdict.** Separate confirmed facts from `Unconfirmed` items (with where you looked), and save notes to the repo research folder when requested.

**Reply:** State the direct answer, primary sources with paths or URLs, explicit `Unconfirmed` gaps, and the recommended next call.
