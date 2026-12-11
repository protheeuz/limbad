# Codex harness adapter

This guide maps Limbad actions, roles, worktrees, and hooks onto OpenAI Codex CLI and App tools.

## Tool mapping

| Limbad action | Codex tool | Notes |
| :--- | :--- | :--- |
| Read files | Shell read (`rg`, `sed`, `nl`) or file-read tool | Inspect callers and seams before editing. |
| Edit files | `apply_patch` | Keep patches minimal and scoped to the task. |
| Run shell | `shell` or `exec_command` | Run tests, formatters, typechecks, and verification scripts. |
| Spawn worker | Multi-agent task or parallel Codex session | Spawn fresh contexts for clean-context review and read fanout. |
| Ask user | Direct prompt in interactive mode | Ask one question per turn during `/grill`; skip blocking questions in unattended runs. |
| Track steps | `update_plan` | Keep a short step list for multi-step changes. |

## Logical role mapping

Configure Limbad's three logical roles in `~/.codex/config.toml` profiles instead of hardcoding model identifiers inside skills:

| Role | Reasoning budget | Codex profile pattern |
| :--- | :--- | :--- |
| `planner` | High or extra-high | Profile with `model_reasoning_effort = "high"` or `"xhigh"`. |
| `coder` | Medium or high | Profile with `model_reasoning_effort = "medium"` or `"high"`. |
| `reviewer` | High or extra-high | Fresh session on the `planner` or dedicated `reviewer` profile given only the diff and spec. |

## Worktree isolation

Run parallel write streams in separate `git worktree` checkouts or Codex worktree threads. Give each worktree its own local port and temporary data directory when running `/verify`.

## Skill invocation

Install Limbad skills into `.agents/skills/` or `~/.agents/skills/`:

```bash
npx skills add protheeuz/limbad
```

Heavyweight skills (`limbad`, `eval-harness`, `fanout`, `campaign`, `formal-verify`, `poke`, and `garden`) include `agents/openai.yaml` with `allow_implicit_invocation: false`, so Codex loads them only when explicitly invoked (`/limbad`, `/eval-harness`, `/fanout`, `/campaign`, `/formal-verify`, `/poke`, or `/garden`).

## Opt-in hooks

Hooks stay off by default. Enable them in Codex by following three steps:

1. Copy or merge `hooks/codex.hooks.json` into `.codex/hooks.json` (or your Codex hook configuration file).
2. Replace `LIMBAD_SCRIPTS_DIR` with the absolute path to `limbad/scripts`.
3. Tune optional environment variables if needed (`LIMBAD_LOOP_THRESHOLD=4`, `LIMBAD_TEST_GUARD_MODE=warn` or `deny` to exit with code 2 on test-file edits, and `LIMBAD_TELEMETRY_LOG=.limbad-telemetry.jsonl`).
