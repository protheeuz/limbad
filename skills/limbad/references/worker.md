# Worker brief

Use this brief when spawning a fresh `planner`, `coder`, or `reviewer`. A spawned worker sees nothing from this chat, so include everything it needs to act without guessing.

## Required fields

1. **Role.** Name `planner`, `coder`, or `reviewer`.
2. **Goal.** Write one concrete sentence naming the deliverable or verdict.
3. **Inputs.** Give exact file paths, diff commands, spec excerpts, or repro commands.
4. **Write scope.** For read-only workers (`planner`, `reviewer`, explorers), state that no files may be edited. For a `coder`, list the exact files or directories owned and the worktree path if isolated.
5. **Constraints.** State non-negotiable rules (for example, leave existing assertions untouched, keep public contracts intact, keep the diff small).
6. **Done checks.** Name the exact commands to run or questions to answer before returning.
7. **Return format.** Cap the reply length (for example, under 300 words) and require file paths with line numbers plus verbatim command results.

## Handoff template

```text
Role: <planner | coder | reviewer>
Goal: <single concrete outcome>
Inputs: <files, diff command, spec path, or failing command>
Write scope: <read-only | owned paths and worktree>
Constraints: <rules and forbidden edits>
Done checks: <exact commands to run and report>
Return: <concise findings, evidence, and any unconfirmed claims>
```

## Before accepting the reply

Check every worker's evidence yourself before trusting its summary. The sign you skipped this is discovering a broken build only after merging. After integrating parallel worktree edits, re-run the decisive check in the main workspace.
