# Cursor harness adapter

This guide maps Limbad actions, roles, worktrees, and hooks onto Cursor Agent tools.

## Tool mapping

| Limbad action | Cursor tool | Notes |
| :--- | :--- | :--- |
| Read files | `Read`, `Grep`, `Glob` | Check callers and project conventions first. |
| Edit files | `StrReplace`, `Write` | Prefer targeted replacements over whole-file rewrites. |
| Run shell | `Shell` | Run builds, lints, tests, and verification scripts. |
| Spawn worker | `Task` or Background Agent | Use separate agents for read fanout or clean-context review. |
| Ask user | `AskQuestion` or chat reply | Ask one question per turn during `/grill`. |
| Track steps | `TodoWrite` | Track multi-step tasks and verification gates. |

## Logical role mapping

Map Limbad's three logical roles in Cursor model settings or subagent configurations:

| Role | Reasoning budget | Cursor mapping |
| :--- | :--- | :--- |
| `planner` | High or extra-high | High-reasoning model in Plan Mode for design and root-cause plans. |
| `coder` | Medium or high | Default coding model in Agent Mode for implementation and fix loops. |
| `reviewer` | High or extra-high | Fresh subagent or separate chat on a high-reasoning model, optionally a different vendor from `coder`. |

## Worktree isolation

Use Cursor's built-in worktree mode for parallel background agents, or create a manual `git worktree` per stream for concurrent edits and isolated test servers. Keep read-only explorers on the main working tree.

## Skill invocation

Install through `.cursor-plugin/plugin.json` or with `npx skills`:

```bash
npx skills add protheeuz/limbad
```

Invoke `/limbad` for full playbook routing, or load a single skill such as `/grill`, `/design`, `/debug`, `/verify`, or `/review`.

## Opt-in hooks

Hooks stay off by default. Enable them in Cursor by following three steps:

1. Copy or merge `hooks/cursor.hooks.json` into `.cursor/hooks.json`.
2. Replace `LIMBAD_SCRIPTS_DIR` with the absolute path to `limbad/scripts`.
3. Tune optional environment variables if needed (`LIMBAD_LOOP_THRESHOLD=4`, `LIMBAD_TEST_GUARD_MODE=warn` or `deny` to block edits to test files, and `LIMBAD_TELEMETRY_LOG=.limbad-telemetry.jsonl`).
