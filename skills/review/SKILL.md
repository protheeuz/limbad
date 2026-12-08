---
name: review
description: Check a diff against repo standards first and the written spec second, using fresh reviewers who never wrote the patch. Use when reviewing a branch, pull request, diff, or contested design.
license: MIT
---

# Review

A reviewer who wrote the code inherits the writer's blind spots. Always separate the author from the verifier.

## Pin the diff and inputs

1. Confirm a fixed base revision (branch, tag, or commit SHA) and check that `git diff <base>...HEAD` is non-empty.
2. Gather the spec source from the issue, ticket, spec doc, or user prompt. If none exists, mark the spec check as skipped instead of guessing requirements.
3. Gather repo standards (`AGENTS.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md`, and linter configs).

## Run two fresh checks in parallel

Spawn two fresh `reviewer` workers in parallel with zero prior writer history.

- **Standards check.** Give this worker the diff command, commit list, repo standards, and fallback smells (duplicated logic, unclear names, raw strings or numbers where a domain type belongs, feature envy, scattered edits for one change, speculative generality, missing resource cleanup, swallowed errors, and weakened test assertions). Repo standards override fallback smells. Skip anything formatters, typecheckers, or linters already enforce, and label each finding as a hard violation or a judgment call.
- **Spec check.** Give this worker the diff command, commit list, and exact spec text. Report missing or partial requirements, unrequested extra work, and behavior that contradicts the spec. Quote the exact spec clause for every finding.

## Keep both reports separate

Present `## Standards` and `## Spec` as separate sections so passing one check never masks a failure in the other. Close with finding counts and the highest-severity item in each section.

## Interrogate a contested design

When a large diff or architecture feels over-built or disputed, run an adversarial `reviewer` pass asking five direct questions:

1. What existing code or module already covers part of this?
2. Which abstraction or layer can we delete without losing clarity?
3. What happens on partial failure, retry, timeout, or bad boundary input?
4. Which existing callers or contracts can break silently?
5. What is the smallest reversible cut if the main assumption turns out wrong?

## Second opinion on another model

For high-risk security, migration, or core contract diffs, run `reviewer` on a different model vendor configured in your harness adapter (`docs/harness/`) so correlated blind spots show up before merge.
