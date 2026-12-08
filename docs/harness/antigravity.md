# Antigravity harness adapter

This guide maps Limbad actions, roles, worktrees, and hooks onto Antigravity CLI and IDE tools.

## Tool mapping

| Limbad action | Antigravity tool | Notes |
| :--- | :--- | :--- |
| Read files | `read_file` | Read exact line ranges to limit context growth. |
| Edit files | `edit_file`, `write_file` | Prefer small `edit_file` edits over full rewrites. |
| Run shell | `run_command` | Set `WaitMsBeforeAsync` for fast checks and avoid shell `sleep`. |
| Spawn worker | `invoke_subagent`, `define_subagent` | Use `research` for read-only fanout and `self` for editing workers. |
| Ask user | `ask_question` or plain text | Ask one decision per turn during `/grill`. |
| Track steps | `update_steps` | Use when work has 3 or more distinct steps. |

## Logical role mapping

Limbad skills name only three logical roles. Map them in your Antigravity model settings or the `invoke_subagent` `Model` parameter:

| Role | Reasoning budget | Antigravity mapping |
| :--- | :--- | :--- |
| `planner` | High or extra-high | `pro` or your default high-reasoning profile for design, specs, and root-cause plans. |
| `coder` | Medium or high | `inherit` (or a fast coding tier) for small edits and warm-cache fix loops. |
| `reviewer` | High or extra-high | Fresh subagent (`pro` or a cross-vendor profile when configured) with zero prior writer context. |

## Worktree isolation

For parallel write streams, pass `Workspace: "share"` (shared repo storage with a separate working tree) or `Workspace: "branch"` (isolated clone) to `invoke_subagent`. Readers and verifiers stay on `Workspace: "inherit"`. Integrate edits back before calling `manage_subagents` with `kill`.

## Skill invocation

Install the plugin from a local clone or Git URL:

```bash
agy plugin install /path/to/limbad
```

Invoke skills directly with `/limbad`, `/grill`, `/design`, `/debug`, or `/review`, or let Antigravity load a matching skill from its frontmatter description.

## Opt-in hooks

Hooks stay off by default because no `hooks.json` sits at the plugin root. Enable them in a workspace by following three steps:

1. Copy `hooks/antigravity.hooks.json` to `.agents/hooks.json`, or merge its entries into your existing `.agents/hooks.json`.
2. Point the script paths in `.agents/hooks.json` at your installed `limbad/scripts/` directory.
3. Tune optional environment variables if needed (`LIMBAD_LOOP_THRESHOLD=4` to nudge after repeated edits to one file, `LIMBAD_TEST_GUARD_MODE=warn` or `deny` to guard test files during bug fixes, and `LIMBAD_TELEMETRY_LOG=.limbad-telemetry.jsonl` for local skill-read logging).
