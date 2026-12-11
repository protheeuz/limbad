---
name: campaign
description: Run large, ambiguous, or unattended multi-step work with concrete done checks, a portable TSV decision log, and hard stop rules after three consecutive reverts. Use when running long autonomous campaigns or multi-slice goals.
disable-model-invocation: true
license: MIT
---

# Campaign

Run multi-step or unattended work with explicit budgets, one small verified edit at a time, and a portable TSV log of every try.

## Set bounds before editing

Pin down four facts before changing code:

1. Exact commands, exit codes, and artifact checks that prove the goal is done.
2. Allowed files or modules, iteration or time budget, and explicit non-goals.
3. Affected callers, state boundaries, and rollback cost.
4. A fresh TSV decision ledger via [scripts/decision-log.mjs](scripts/decision-log.mjs):

```bash
node skills/campaign/scripts/decision-log.mjs --file .limbad-campaign.tsv --start "<goal and done check>"
```

## Tackle the riskiest unknown first

Split the goal into independently testable units. Prove the hardest integration, migration, or performance constraint before polishing easy pieces. Record current build, test, or metric baselines and write a failing check before editing implementation code.

## Loop one change at a time

1. State one hypothesis and its expected check output, then apply the smallest diff to test it.
2. Run the real build, test, or benchmark command and tag the outcome as `VERIFIED` (passed), `NOT VERIFIED` (failed), or `INCONCLUSIVE` (broken setup or noisy signal).
3. Keep only `VERIFIED` edits. Revert `NOT VERIFIED` or broken tries before starting the next step.
4. Record every outcome in the ledger:

```bash
node skills/campaign/scripts/decision-log.mjs --file .limbad-campaign.tsv --append \
  --phase "<unit>" --decision "<change>" --why "<hypothesis>" \
  --evidence "<command or artifact path>" --result "<VERIFIED|NOT VERIFIED|INCONCLUSIVE|REVERTED>"
```

## Stop and escalate

Pair throughput with quality counters so progress never masks decay: track `VERIFIED` slices alongside new lint suppressions, skipped tests, and revert streaks (`node scripts/garden-scan.mjs --baseline <file>` when available). After three reverted tries in a row on the same unit, any new lint suppression or weakened test added to force green checks, or once the iteration or time budget runs out, stop immediately. Log `ESCALATED` in the ledger with the disproved premise, do not attempt another patch, and ask the operator how to proceed.

Run reversible local work autonomously (local edits, tests, temporary worktrees, builds, and lints). Always pause for operator approval before deploys, production database writes or migrations, force-pushes, deleting non-temporary data, or sending external messages and webhooks.

## Hand off to a fresh reviewer

Compact the ledger and large tool outputs into a bounded digest before review:

```bash
node skills/campaign/scripts/decision-log.mjs --file .limbad-campaign.tsv --digest --max-chars 4000
```

Send that digest, the diff, and the done check to a clean-context `reviewer` who never edited the branch.
