---
name: tdd
description: Write failing tests at public seams before code, match test depth to risk, and leave existing assertions untouched during fixes. Use when building features test-first, locking down regressions, or picking test seams.
license: MIT
---

# Test-driven development

Test observable behavior at public seams so tests survive internal refactors.

## Match the test to the risk

Pick the right test depth instead of mocking every internal helper:

- **Pure unit and property tests.** Use on domain logic, parsers, state transitions, money math, and invariants. Throw edge cases and generated inputs at them.
- **Real-boundary integration and contract tests.** Prefer real local databases, real serializers, and schema or OpenAPI checks over mocked collaborators. Swap only real external dependencies (payment gateway, clock, email provider).
- **Thin end-to-end smoke checks.** Keep a small set of real user flows for critical paths and pair them with `verify`.
- **Fault checks on risky diffs.** On money, auth, parser, or state-machine changes, temporarily invert a branch or drop a guard (or run a mutation tool) to confirm the new test actually fails.

## Agree on seams first

A seam is the public interface where callers observe behavior.

1. Read `CONTEXT.md` and nearby tests to match existing conventions and domain names.
2. List the target seams before writing tests. Prefer fewer, higher-level seams.
3. Never test private helpers directly or assert through hidden side channels.

## Red then green, one slice at a time

Work one vertical slice at a time. Never write a whole layer of speculative tests up front.

1. Write one failing test for one concrete behavior using expected values from an independent source (spec, worked example, or literal), never recomputed with the formula under test.
2. Run it and confirm it fails for the right reason. If the test passes before your fix, your test is wrong.
3. Write the smallest production change that turns it green.
4. Repeat for the next slice. Save structural cleanup for a separate green pass.

## Leave existing tests alone

During bug fixes and refactors, existing test assertions are read-only:

- Never delete, weaken, skip, or silently rewrite an existing assertion to make a suite pass.
- Never trade a concrete check for a looser matcher (`toBeTruthy`, a broad regex, or an ignored status code).
- If an old test contradicts the real requirement or locks in an obsolete bug, stop editing, quote both the requirement and the test to the user, and ask before changing the test.
