# Repository agent guide

Keep this file short. Put rare details in subsystem docs or skills, and move recurring rules into types, linters, or tests instead of growing prose.

## Repository map

- `<app-or-src>/` holds primary application source.
- `<tests>/` holds automated unit, integration, and contract tests.
- `CONTEXT.md` holds the domain glossary (terms only, no implementation notes).
- `docs/adr/` holds hard-to-reverse architecture decisions.

## Standard commands

- **Format.** `<format-command>`
- **Lint and typecheck.** `<lint-and-typecheck-command>`
- **Tests.** `<test-command>`
- **Verify running app.** Run the local `verify-<app>` skill or `<verify-command>`.

## Non-negotiable rules

1. **Protect user data and contracts.** Never run destructive queries or migrations against production data, and never break released API contracts without explicit approval.
2. **Never weaken existing tests.** During bug fixes and refactors, never weaken or delete existing test assertions to make a suite pass. Stop and escalate if an existing test contradicts the spec.
3. **Prove before handoff.** Never claim a build, lint, test, or user flow passed unless you ran it after your latest edit and observed its output.
4. **Stop instead of guessing.** Ask one clear question when requirements are ambiguous or two existing patterns conflict.
5. **Escalate repeated mistakes.** After the same mistake happens twice, move the guardrail into architecture, types, a lint rule whose error names the fix, or a test, then delete the superseded prose.

## Rule-to-enforcer table

Log promoted rules here and delete redundant bullets above once enforced:

| Mistake class | Enforcer rung | Exact check or path | Deleted prose |
| :--- | :--- | :--- | :--- |
| Example unused imports | Lint (3) | `<linter-config>` | Removed manual import check |
