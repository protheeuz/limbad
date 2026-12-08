# PR ship playbook

**You own the merge bar. Check the diff, prove the build, clear both reviews.**

## Active skills (max 3)

- `review`
- `verify`
- `prose`

## Flow

1. **Inspect the full diff (`planner`).** Confirm the base ref and read every changed file and commit. Strip debug logs, scratch files, commented-out code, and unrequested edits.
2. **Run static checks and tests (`coder`).** Run the repo's format, lint, typecheck, and relevant test commands. Record exact exit codes.
3. **Prove the running build (`coder` with `verify`).** Exercise the changed user flow or API endpoint on a fresh build. Run `doctor` first so you never test stale artifacts.
4. **Run independent reviews (`reviewer` with `review`).** Spawn fresh clean-context workers to check repo standards and spec compliance separately. Fix every hard violation and real spec gap, then re-verify.
5. **Tighten the writing (`prose`).** Clean new comments, docs, changelog entries, and PR descriptions into plain, factual prose with no fluff or narration comments.

**Reply:** State what changed, every check run with exact results, resolved review findings, and any remaining risk or manual step.
