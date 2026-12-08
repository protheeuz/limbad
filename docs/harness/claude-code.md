# Claude Code harness adapter

This guide maps Limbad actions, roles, worktrees, and hooks onto Claude Code tools.

## Tool mapping

| Limbad action | Claude Code tool | Notes |
| :--- | :--- | :--- |
| Read files | `Read`, `Grep`, `Glob` | Inspect callers and seams before editing. |
| Edit files | `Edit`, `Write`, `MultiEdit` | Keep edits minimal and scoped to the task. |
| Run shell | `Bash` | Run checks and deterministic scripts directly. |
| Spawn worker | `Agent` or `Task` | Spawn fresh contexts for read fanout and clean-context review. |
| Ask user | `AskUserQuestion` or plain text | Ask one decision per turn during `/grill`. |
| Track steps | `TodoWrite` or `TaskCreate` | Track multi-step checklists explicitly. |

## Logical role mapping

Map Limbad's three logical roles in your Claude Code profile, agent definitions, or subagent parameters:

| Role | Reasoning budget | Claude Code mapping |
| :--- | :--- | :--- |
| `planner` | High or extra-high | High-reasoning tier for specs, design, and root-cause plans. |
| `coder` | Medium or high | Standard coding tier for focused edits and warm-cache fix loops. |
| `reviewer` | High or extra-high | Fresh subagent on a high-reasoning tier given only the diff and spec. |

## Worktree isolation

Use `git worktree add` (or Claude Code's `isolation: "worktree"` subagent option) whenever two workers edit disjoint files concurrently. Give each worktree its own dev-server port during `/verify`, and remove temporary worktrees once changes are merged.

## Skill invocation

Install through the Claude Code plugin marketplace or `npx skills`:

```bash
claude plugin marketplace add protheeuz/limbad
claude plugin install limbad@limbad
# or install skills directly into .claude/skills/:
npx skills add protheeuz/limbad
```

Invoke workflows with `/limbad:limbad` (when installed as a plugin) or `/limbad` (when installed via `npx skills`), and individual skills such as `/grill`, `/design`, `/tdd`, or `/review`.

## Opt-in hooks

Hooks stay off by default. Enable them in a project by following three steps:

1. Merge `hooks/claude-code.hooks.json` into `.claude/settings.local.json` (or `~/.claude/settings.json`).
2. Replace `LIMBAD_SCRIPTS_DIR` with the absolute path to `limbad/scripts`.
3. Tune optional environment variables if needed (`LIMBAD_LOOP_THRESHOLD=4` to nudge after repeated edits to one file, `LIMBAD_TEST_GUARD_MODE=warn` or `deny` to exit with code 2 on test-file edits, and `LIMBAD_TELEMETRY_LOG=.limbad-telemetry.jsonl` for local skill-read logging).
