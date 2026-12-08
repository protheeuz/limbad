---
name: correct
description: Turn repeated mistakes into structural guardrails instead of prose rules, track enforced rules in a table, and filter session takeaways through a 6-month retention check. Use when a mistake repeats twice or when wrapping up a session.
license: MIT
---

# Correct and reflect

Prose rules fade as context grows. When the same mistake happens 2 or more times, move the check into code and delete the prose it replaces.

## Escalate up the enforcement ladder

Start at the top and stop at the highest rung that makes the mistake impossible or loud:

1. **Architecture.** Remove the footgun structurally with a single entry point, a narrow module seam, a scoped wrapper, or a safe default.
2. **Types and schemas.** Make invalid states unrepresentable with branded IDs, tagged unions, and strict parsing at boundaries.
3. **Lint rule naming the fix.** Add a static rule whose error prints the exact replacement, such as telling the developer to use `MediaQuery.sizeOf(context)` instead of `MediaQuery.of(context)`.
4. **Behavior test.** Add a fast automated test at the real seam that fails whenever the mistake returns.
5. **Prose as last resort.** Write prose only when rungs 1 to 4 cannot express the rule, and cap it at one concrete sentence.

## Watch the new check fail first

An untested check gives false confidence:

1. Trigger the bad pattern in a scratch edit or failing test case.
2. Confirm the new type, lint rule, or test actually fails with a diagnostic naming the fix.
3. Revert the fault and confirm the check passes cleanly.

## Log the enforcer and delete old prose

Record every promoted check in the repository's `AGENTS.md` rule-to-enforcer table:

| Mistake class | Enforcer rung | Exact check or path | Deleted prose |
| :--- | :--- | :--- | :--- |
| Relative imports in Dart | Lint (3) | `analysis_options.yaml` (`always_use_package_imports`) | Removed import bullet from `AGENTS.md` |

Delete any `AGENTS.md` bullet or skill paragraph replaced by a stronger enforcer right away. Never keep duplicate prose as backup.

## Session reflection (`/reflect`)

At the end of a non-trivial session, test every candidate note against one question. Will a fresh agent still need this fact 6 months from now?

- **No.** Discard one-off debugging notes, transient outages, and temporary branch state.
- **Yes, and enforceable.** Queue repeated mistake classes, contract checks, and invariants for rungs 1 to 4 instead of adding prose rules.
- **Yes, and non-enforceable.** Record domain glossary terms, hard-to-reverse ADRs, and verification gotchas in `CONTEXT.md`, `docs/adr/`, or the matching feature map's `Gotchas` section.
