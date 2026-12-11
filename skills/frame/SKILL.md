---
name: frame
description: Sharpen a vague or risky request before planning by restating scope, grounding prompts in real repo files, or naming the exact problem class. Use when framing errors would waste engineering work.
license: MIT
---

# Frame

Sharpen the problem before you plan or edit. Pick the smallest mode that fits, and stay read-only unless the user approves saving notes or glossary edits.

## Pick a mode

- **Echo.** Use on clear-looking tasks where one silent misunderstanding would burn an hour.
- **Deepen.** Use when a rough prompt needs real repo evidence, sharper tools, or an outside check before execution.
- **Lexicon.** Use when an unfamiliar problem belongs to a known engineering class with better terms and known traps.

## Echo

Before editing, write three short bullets in your own words without parroting the prompt:

- **Goal.** Exact observable outcome that finishes the task.
- **Non-goals.** Adjacent changes, cleanups, or edge cases intentionally left out.
- **Load-bearing assumptions.** Facts that invalidate the plan if wrong.

Pause only if a load-bearing assumption is risky or contradicted by the repo. Otherwise move on.

## Deepen

Read relevant repo files, schemas, configs, and tests first so every upgrade matches real code. Tighten the brief on four points:

1. **Specialist check.** What failure mode or invariant would a domain expert test first?
2. **Primary input.** Replace secondhand summaries with logs, traces, specs, source files, or repro commands.
3. **Exact tool.** Name the test seam, profiler, query plan, or verification script to run.
4. **Empirical check.** State what empirical run, counterexample, or objective check outside the writer's opinion settles the claim (schema check, baseline metric, property test, or reference output). Prefer concrete, high-bar targets such as turning a past bug class into a property test or deleting dead paths with zero behavior drift.

Raise rigor without adding features or widening deliverables. The sign you drifted is proposing extra capabilities nobody asked for. Run a small spike when a quick experiment settles a technical question, and send pure product, UX, priority, or policy calls to the user or `grill`.

## Lexicon

When a task hits an unfamiliar domain or overloaded jargon:

1. **Compare problem classes.** Contrast two or three competing classes (for example, rate limiting, load shedding, and backpressure) using concrete signs from the repo.
2. **Rank domain terms.** List three to eight terms ordered by design payoff, each with a one-line operational meaning. Verify every cited project, paper, or standard live against official sources; tag anything unchecked or offline as `[Unverified, offline]`.
3. **Map neighboring fields.** Cite one or two adjacent fields and state what carries over and where the analogy breaks.
4. **Check local names.** Read `CONTEXT.md`, ADRs, and existing symbols. Flag clashes between textbook words and local names so the repo keeps one name per concept.

Hand off to `grill` for open product calls, `design` for callers and seams, or `spec` for vertical slices.
