---
name: write-a-skill
description: Author or tighten portable agent skills with agentskills.io metadata, short sharp prose, tight context budgets, and script offloads. Use when creating, auditing, or splitting a skill.
license: MIT
---

# Write a skill

Write short, portable skills that trigger cleanly, push deterministic checks into scripts, and say what the agent must do without textbook essays.

## Pin the scope before writing

- **Single job.** Cover one recurring task. Split the skill if it spans two unrelated domains.
- **Exact triggers.** Name the user requests, file types, or workflow moments that should load it.
- **Script offloads.** Move parsing, validation, and formatting into `scripts/` instead of prose instructions.
- **Rare references.** Move lookup tables, long examples, and templates into `references/`.

## Layout and size budgets

```text
<skill-name>/
  SKILL.md          # Aim for 25 to 55 lines (< 120 core cap, < 500 hard cap)
  references/       # Loaded only when deep detail is needed
  scripts/          # Deterministic, testable CLI helpers
  agents/           # Optional harness metadata (such as openai.yaml)
```

- Match folder name and frontmatter `name` exactly in lowercase kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`).
- Keep frontmatter to `agentskills.io` fields (`name`, `description` up to 1,024 chars, and optional `license`). Write `description` in third person with sentence 1 stating what the skill does and sentence 2 starting with `Use when `.
- Keep core skills under 120 lines and 8,000 bytes (hard upper cap 500 lines and 24,000 bytes), and keep relative links one level deep.

## Writing craft

- **State concrete rules, not labels.** Describe the exact behavior instead of citing textbook acronyms, coined buzzwords, or abstract metaphor nouns.
- **Cut generic sentences.** Delete any line that could sit unchanged in another project's docs. Tell the agent what to do, and skip the rationale unless the rule would be misread without it.
- **Use plain formatting.** Write whole sentences with articles and verbs under sentence case headings. Never use em dashes, en dashes, prose arrows, slash pairs in prose, mid-sentence colons, or bold-label-plus-colon list items.
- **Keep skills portable.** Name logical roles (`planner`, `coder`, `reviewer`) instead of vendor model slugs, and omit secrets, absolute local paths, and machine-specific assumptions. When a check belongs in types, lints, or tests, enforce it there instead of adding prose.
- **Keep code comments clean.** In any bundled script, keep only non-obvious contracts, invariants, safety or security reasons, and external quirks with links; delete commented-out code, narration, and unlinked hacks.

## Validate before finishing

Run `node scripts/validate-stack.mjs` and your harness validator (such as `agy plugin validate --strict`) to check frontmatter, sizes, links, vendor slugs, and prose style.
