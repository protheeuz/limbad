# Eval playbook

**You own the evidence. Test real tasks, cut rules that fail to pay rent.**

## Active skills (max 3)

- `eval-harness`
- `correct`

## Flow

1. **Inventory rules and hits (`planner` with `eval-harness`).** Audit active rules, skills, and local telemetry (`scripts/hook-telemetry.mjs --report`) to flag zero-hit skills and prose already enforced by linters or types.
2. **Lock the experiment (`planner` with `eval-harness`).** Pick real past repo tasks, define the three comparison arms (full stack, domain-only, minimal root), and set the prune threshold before running any trial.
3. **Run blinded trials (`coder` in isolated sandboxes).** Run each arm in sanitized candidate directories with no leak words (`eval`, `test`, `judge`, `rubric`, `benchmark`, `candidate`). Record pass rates, token counts, wall time, and tool calls.
4. **Grade blind and read transcripts (`reviewer` with `eval-harness`).** Grade paired outputs with candidate order swapped. Check transcripts to verify whether agents actually loaded and used the evaluated rule or skill.
5. **Cut or harden (`correct`).** Delete instructions that miss the prune threshold or add cost without lifting pass rate. Move recurring rules into architecture, types, lints, or tests and delete the superseded prose.

**Reply:** Report the arm comparison table, transcript hit findings, deleted rules, and any checks moved into tooling.
