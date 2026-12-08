# Writing Agent Briefs

An agent brief is the structured contract posted on an issue or PR when it moves to `ready-for-agent`. The original thread is background; the brief defines what the agent must build or finish.

## Principles

### Durability Over Stale Paths

Issues can wait days or weeks before an agent picks them up. Write briefs that remain valid across refactors:

- Describe interfaces, types, config shapes, and behavioral contracts.
- Avoid fragile file paths and line numbers that drift after unrelated edits.

### Behavioral, Not Procedural

Specify **what** the system must do, not line-by-line steps for **how** to code it.

- Good: "`SkillConfig` accepts an optional `schedule` field parsed as a 5-field cron expression."
- Bad: "Open `src/types/skill.ts` and add a field at line 42."

### Concrete Acceptance Criteria & Scope Boundaries

Every criterion must be independently verifiable. Always include an explicit `Out of scope` section so autonomous agents do not expand scope silently.

## Template

```markdown
## Agent Brief

**Category:** bug | enhancement
**Summary:** One-line summary of the outcome.

**Current behavior:**
What happens today (for a PR, describe the current state of the diff and remaining gaps).

**Desired behavior:**
What must happen after the work completes, including edge cases and error states.

**Interfaces & contracts:**
- `TypeName`: required field or contract change.
- `functionName()`: expected input, output, and error behavior.

**Acceptance criteria:**
- [ ] Verifiable criterion 1
- [ ] Verifiable criterion 2
- [ ] Verifiable criterion 3

**Out of scope:**
- Explicitly excluded change 1
- Explicitly excluded change 2
```

## PR Brief Delta

For an external PR, **Current behavior** summarizes what the existing diff already covers and what gaps remain (missing error handling, untested edge case, style mismatch). **Desired behavior** and **Acceptance criteria** define only the finishing work required before merge.
