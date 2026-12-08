# Refactor playbook

**You own equivalence. Lock the baseline, cut structure, prove nothing shifted.**

## Active skills (max 3)

- `design`
- `build`
- `review`

## Flow

1. **Map callers and lock the baseline (`planner` with `design`).** Trace every caller and external consumer of the target modules. Run the existing test suite and build before changing a line so you start from green.
2. **Cover missing seams.** If the target interface lacks behavior tests, add them at the public boundary first. Never couple new tests to internals you plan to delete.
3. **Reshape the modules (`planner` with `design`).** Run the deletion test and trace the call graph. Collapse pass-through wrappers into deeper modules with smaller interfaces and clearer layer error boundaries.
4. **Edit surgically (`coder` with `build`).** Delete before adding. For repetitive multi-file changes, write a deterministic script or codemod instead of editing dozens of sites by hand. Keep behavior changes out of a refactor diff.
5. **Prove equivalence (`coder`).** Re-run the baseline tests, typechecks, and linters without changing pre-existing test expectations.
6. **Review in a clean session (`reviewer` with `review`).** Confirm the diff has no silent behavior drift, dead code, or speculative layers.

**Reply:** Summarize what structure changed, why callers stay compatible, and the exact baseline and post-refactor check results.
