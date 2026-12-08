---
name: grill
description: Resolve unclear requirements, edge cases, and product trade-offs one question at a time before coding. Use when intent is ambiguous, trade-offs need sign-off, or the user asks to grill a plan.
license: MIT
---

# Grill

Settle every open decision before touching code. One wrong assumption costs far more than one sharp question.

## Rules

1. **Ask one question per turn.** Never dump a five-question survey. Wait for the answer before moving to the next branch.
2. **Lead with your recommendation.** Put the recommended option first with one sentence of reasoning, then list real alternatives.
3. **Look up facts and ask only decisions.** Read the codebase, schemas, commit history, configs, and docs for facts instead of quizzing the user. Save questions for product intent, priority, trade-offs, and ownership.
4. **Ask roots before leaves.** Settle scope, invariants, user contract, and data ownership before naming, layout, or error wording.
5. **Wait for sign-off.** Do not edit code until the user confirms the final summary. The sign you rushed this is rewriting code mid-task because a core assumption shifted.

## Aligning with repo docs

When the repo keeps `CONTEXT.md` (domain glossary) or `docs/adr/` (architecture decision records):

1. Read `CONTEXT.md` and relevant ADRs before asking the first question.
2. Call out naming clashes right away (for example, `CONTEXT.md` defines `Order` as X while the request uses it as Y).
3. Update `CONTEXT.md` inline as domain terms settle.
4. Propose a new ADR only when a choice is hard to reverse, surprising without context, and resolves a real trade-off.

## UI and reuse checks

When grilling a screen, widget, or visual mockup:

1. Scan existing shared components and design tokens first.
2. Map every element in the request or mockup to an existing component and confirm reuse versus a new variant one question at a time.

## Exit summary

Close the interview with a short bulleted list of settled decisions, explicit non-goals, and open constraints. Move to `/design`, `/spec`, or code only after the user approves it.
