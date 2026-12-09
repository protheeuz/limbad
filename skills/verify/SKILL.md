---
name: verify
description: Create, run, and update a repo-local verification skill and feature maps to prove changes work in the real app. Use before finishing UI, API, or end-to-end work, or when setting up verification.
license: MIT
---

# Verify

Unit tests check parts in isolation. Verification proves the built app works from the user's point of view before handoff.

## Prove the running app before handoff

Never close a user-facing or runtime change on static checks alone:

1. Run the repo's local `verify-<app>` skill, or create one from `templates/verify-skill.template.md` when missing.
2. Exercise the exact changed flow end to end against the real running app, API, or CLI.
3. Report the exact commands you ran, the observed end states, and anything you could not verify in this environment. Leave out anything you did not run.

## Local `verify-<app>` layout

Keep project boot commands, auth steps, and feature details inside the target repo (for example, `.agents/skills/verify-<app>/SKILL.md`), never hardcoded in generic skills. Include four pieces:

- **Build freshness check (`doctor`).** Run first. Verify the running server, bundle, migrations, or binary match the current workspace revision so you never test stale artifacts. The sign you skipped this is chasing a bug you already fixed.
- **Worktree and port isolation.** Derive deterministic ports, temp data directories, and local env files per worktree so parallel agents do not collide on `:3000` or shared databases.
- **Explicit end-state waits.** Wait for observable signals (HTTP `/health` 200, a specific DOM element, a ready log line, or a database row), never fixed `sleep` delays.
- **Per-feature maps.** Store feature notes in `features/<area>.md` and load only the file matching your diff so context stays small.

## Four-heading feature map format

Every feature map uses these exact four H2 headings (see `templates/feature-map.template.md`):

```markdown
## Sub-features
Concrete capabilities and states inside this area.

## How to get to it (user POV)
Exact navigation steps, URLs, CLI flags, or preconditions from a clean start.

## Driving it
Exact selectors, API calls, fixtures, and observable end-state checks.

## Gotchas
Auth quirks, feature flags, async timing traps, seed data needs, and known flakes.
```

## Keep the map current

- **During feature work.** Whenever a verification run hits an undocumented auth step, seed requirement, selector change, or startup quirk, update `Gotchas` or `Driving it` in the same task so the next agent does not pay that discovery cost again.
- **Periodic upkeep pass.** When auditing an existing `verify-<app>` skill for drift across all features, follow [references/upkeep.md](references/upkeep.md): run a parallel read-only source wave, drive every feature live under strict health and cleanup invariants, never edit product code, and stamp `last-audited-commit` when clean or changed.
