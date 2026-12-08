# Feature playbook

**You own the design. Plan, review, verify.** Delegate implementation and keep the lead.

## Active skills (max 3)

- `grill` (skip only when requirements and seams are already settled)
- `design`
- `tdd` or `verify` (pick `tdd` for logic and API slices, `verify` for UI and end-to-end flows; run both in sequence without loading extra skills)

## Flow

1. **Clarify (`planner` with `grill`).** Read the codebase first so you only ask decisions. Ask one question at a time until scope, edge cases, and acceptance checks are clear.
2. **Design (`planner` with `design`).** Map callers and seams, name the data shapes, trace the happy path (`A`), mark failure points (`E`) and dependencies (`R`), and agree on test seams.
3. **Checkpoint.** Answer the four pre-edit questions. Split multi-layer work into thin vertical slices.
4. **Build (`coder` with `tdd` or `build`).** Ship one vertical slice at a time. Write the failing seam test first, write the smallest change that passes, and stay in the warm session for routine compile, lint, and test fixes.
5. **Verify (`coder` with `verify`).** Prove the feature works in the real app or runtime, not only in unit tests. Check build freshness first.
6. **Review (`reviewer` with `review`).** Spawn a fresh reviewer with only the diff, repo standards, and spec. Fix confirmed issues before finishing.
7. **Harden when needed.** If a failure mode repeated twice, run `correct` after the fix is verified.

**Reply:** State what shipped, the seams tested, the exact commands and runtime checks you ran with results, and any open risk.
