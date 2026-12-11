# Ship train playbook

**You own the verdicts, never the PRs. One isolated owner builds each branch off trunk, an independent verifier proves the running change, and nothing merges until the verified patch matches the head that lands.**

## Active skills (max 3)

- `fanout`
- `verify`
- `review` (swap in `poke` for high-risk migrations, auth, or concurrency PRs)

## Flow

1. **Lock merge authority up front.** List the PR queue and confirm whether the operator granted auto-merge permission or wants every PR parked at `merge-ready`. A request for a plan is never a merge grant.
2. **Spawn one owner per PR off trunk.** Give each independent PR its own branch and isolated worktree via `fanout` (`Slice`), branched directly off `main` instead of stacking. Push early, open PRs ready so CI runs in parallel, and record checkpoints via `skills/campaign/scripts/decision-log.mjs` so another worker can resume cleanly if a session drops.
3. **Prepare a clean code-ready head.** Run repo format, lint, typecheck, unit tests, and `prose` cleanup before calling verifiers. Rebase onto current trunk once so verification tests a realistic merge base.
4. **Run independent verification once.** Spawn fresh verifiers who never wrote the branch (`verify` on the real running surface plus `review`, and `ripples` or `/poke` on risky boundaries). Green CI alone never clears a PR. Record `PASS`, `PASS+NOTES`, or `FAIL` pinned to the verified base and head SHAs. Block only on proven user-visible defects, failed checks, or docs broken by this PR; send everything else to follow-up tickets.
5. **Babysit CI and guard rebases with `scripts/pr-train.mjs`.** Inspect the PR queue with `node scripts/pr-train.mjs status --pr <num>`. Before merging, run `node scripts/pr-train.mjs trunk-check --base origin/main --head <branch>` so you only rebase when trunk touched overlapping files, CI configs, lockfiles, or direct callers. After any rebase, run `node scripts/pr-train.mjs patch-id --verdict-base <old-base> --verdict-head <old-head> --base origin/main --head <branch>`:
   - `MATCH` means the rebased patch is byte-equivalent to the verified patch; wait for fresh green CI on the new head.
   - `CHANGED` means conflict edits altered the patch; re-verify before merging.
   Stop and report if a PR needs more than 2 rebases.
6. **Hold the paired quality brake.** Pair PR volume with quality checks across the queue: independent verifier reject rate, new lint or type suppressions (`node scripts/garden-scan.mjs --baseline <file>`), and skipped tests. If two consecutive PRs fail independent verification or new suppressions appear, pause the train and run `/garden` or `correct` on the repo instead of pushing more PRs through a noisy environment.
7. **Land one PR at a time and confirm state.** When auto-merge is granted, merge lowest-dependency PRs first and re-read remote PR state (`MERGED` targeting `main`) instead of trusting a merge queue command's exit code. Without an explicit grant, stop cleanly at `merge-ready` with receipts attached.

**Reply:** Present the PR queue table, each PR's independent verdict and pinned SHA, `trunk-check` and `patch-id` outcomes, paired quality metrics, confirmed merges, and any blocked PRs with exact failure output.
