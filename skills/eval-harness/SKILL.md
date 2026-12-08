---
name: eval-harness
description: Audit agent instructions and compare three clean copies of a repo on real tasks to test whether skills or root rules improve pass rates, then prune text that fails the bar. Use when auditing AGENTS.md, pruning unused skills, or testing harness changes.
disable-model-invocation: true
license: MIT
---

# Eval harness and self-pruning

Every line of agent instruction competes for context and attention. Keep only rules that measurably lift real tasks, and automate or delete the rest.

## Run a static audit first

Complete four quick checks before spending tokens on trials:

1. **Usage telemetry.** Run `node scripts/hook-telemetry.mjs --report` (or inspect session logs) to flag skills with zero reads over the last quarter.
2. **Duplicate checks.** Delete any prose rule in `AGENTS.md` or skills already enforced by a formatter, typechecker, linter, schema, or test.
3. **Automation candidates.** Flag repeated prose warnings that can move into architecture, types, lints, or tests through `correct`.
4. **Size budgets.** Check that every core `SKILL.md` stays under 120 lines and 8,000 bytes, with rare lookup tables moved to `references/`.

## Compare three clean copies on real tasks

Write down the prune threshold before running trials, such as requiring at least a 5 percentage point pass-rate gain without raising median cost or failure variance. Test three clean copies of the repo on the same real historical tasks with automated pass and fail checks:

- **Full.** Root instructions plus the target skills.
- **Domain notes only.** Minimal generic prompt plus project domain context.
- **Minimal root.** Bare repo instructions with no skills.

Run each trial in an isolated temporary directory whose path, filenames, and prompts omit leak words (`eval`, `test`, `judge`, `rubric`, `benchmark`, `candidate`). Use neutral directory names like `work-alpha` and `work-beta`.

## Grade blind and check transcripts

Strip all branch names and labels before a fresh `reviewer` grades paired diffs on subjective criteria. Run every pair twice in swapped order (`(X, Y)` then `(Y, X)`), counting a win only when both orderings agree and scoring a tie otherwise. Inspect every run's tool trace to see whether the agent actually read the skill or doc under test. A pass where the skill stayed unread never counts as proof of value.

## Record the scorecard and prune

| Copy | Pass rate | Skill read rate | Median tokens | Median time | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Full | % | % | N | s | Keep or prune |
| Domain notes only | % | % | N | s | Keep or prune |
| Minimal root | % | % | N | s | Baseline |

Prune any skill or root rule that misses the pre-registered bar, then run `node scripts/validate-stack.mjs`.
