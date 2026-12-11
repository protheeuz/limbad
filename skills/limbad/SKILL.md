---
name: limbad
description: Route engineering work to one focused playbook, split planner, coder, and reviewer roles, and cap loaded skills at three. Use when running /limbad or coordinating a multi-step engineering task.
disable-model-invocation: true
license: MIT
---

# Limbad

Pick one playbook and keep loaded context small.

## Read-only help questions

When the user asks which skill to use or how limbad works, answer with one concrete starter prompt and a short workspace check covering repo rules, tests, and manifests. Never edit files to answer a help question.

## Pick one playbook

| Task | Playbook | Primary skills (max 3) |
| :--- | :--- | :--- |
| New feature or product change | [feature.md](references/playbooks/feature.md) | `grill`, `design`, `tdd` or `verify` |
| Bug or regression | [bug-fix.md](references/playbooks/bug-fix.md) | `debug`, `tdd`, `verify` |
| Cleanup or internal migration | [refactor.md](references/playbooks/refactor.md) | `design`, `build`, `review` |
| UI migration with visual baseline | [pixel-lock.md](references/playbooks/pixel-lock.md) | `verify`, `build`, `fanout` |
| Unknown codebase or external docs | [investigation.md](references/playbooks/investigation.md) | `research`, `design` |
| Latency, memory, or throughput work | [perf-hillclimb.md](references/playbooks/perf-hillclimb.md) | `autopsy` or `benchmark`, `build` |
| Long unattended run | [autonomous.md](references/playbooks/autonomous.md) | `campaign`, `tdd`, `verify` |
| Pre-merge PR check | [pr-ship.md](references/playbooks/pr-ship.md) | `review`, `verify`, `prose` |
| Multi-PR verified merge train | [ship-train.md](references/playbooks/ship-train.md) | `fanout`, `verify`, `review` or `poke` |
| Periodic codebase gardening | [garden.md](references/playbooks/garden.md) | `garden`, `correct`, `review` |
| Skill, rule, or hook audit | [eval.md](references/playbooks/eval.md) | `eval-harness`, `correct` |

Load at most three skills for a task. Drop the third when two do the job.

## Close calls

| Pair | Pick the first when | Pick the second when |
| :--- | :--- | :--- |
| `grill` vs `frame` | Product or UX choices need user sign-off one question at a time. | The prompt needs tighter scope, primary inputs, an outside check, or shared terms first. |
| `explain` vs `research` | Explaining local code, commit history, or how this repo fits together. | Checking external APIs, RFCs, third-party docs, or unfamiliar tools. |
| `debug` vs `autopsy` | Reproducing and fixing a failing flow or logic bug. | Cutting open a live slowdown, leak, hang, or existing trace or heap dump (diagnosis only). |
| `debug` vs `benchmark` | Finding why code fails, flakes, or just got slower. | Measuring, comparing, or auditing latency, throughput, memory, or speedup claims. |
| `review` vs `ripples` vs `poke` | Checking a diff against repo standards and spec (`review`). | Tracing non-grep downstream fallout (`ripples`) or running adversarial proof-or-silence attacks (`/poke`). |
| `fanout` vs single thread | Disjoint work or competing prototypes pay back the isolation cost. | Edits share files, lockfiles, or sequential steps. |
| `campaign` vs standard playbooks | Ambiguous multi-slice or unattended work needs a decision log and revert cap. | Bounded work fits one playbook (`feature`, `bug-fix`, `refactor`, `pr-ship`). |
| `formal-verify` vs `tdd` | Concurrency, sync outboxes, state machines, parsers, ledgers, or unsafe boundaries. | Routine features, CRUD handlers, UI behavior, or ordinary regressions. |
| `correct` vs `garden` | Reacting right after one mistake repeated twice in a task or session. | Running a scheduled pass across the whole repo to pull suppressions, dead paths, unguarded bugs, and stale prose. |

## Checkpoint before editing

Answer four questions in four short lines before changing files:

1. **Blocking steps.** What must finish before anything else can start (repro, schema, contract, or user call)?
2. **Parallel work.** Which reads, modules, or checks can run at once without touching the same files?
3. **Shared state.** Which files, ports, databases, or lockfiles must stay serialized?
4. **Smallest cut.** What is the narrowest slice or diff that proves the change works?

## Roles and reasoning spend

Spend heavy reasoning on planning and verification. Use a faster tier for routine edits. Never hardcode vendor model names.

- **Planner.** Frame the problem, map callers, choose seams, and write the spec or diagnosis plan.
- **Coder.** Ship the smallest diff that fits the plan and run fix loops in the warm session.
- **Reviewer.** Inspect the diff and proof in a fresh session with no writer history.

## Reuse the session or spawn fresh

- **Keep the warm session** for compile, typecheck, lint, and test loops where prior file reads still hold.
- **Spawn a fresh worker** using [worker.md](references/worker.md) for parallel read-only exploration (or `fanout` for Slice, Race, and Graft runs), disjoint edits in isolated worktrees, and clean-context reviews. Never have the author review their own diff on non-trivial work.
- **Reset after four failed edits on one file.** Stop patching. Spawn a fresh planner with only the error output and the original requirement so it can question the premise.

## Proof and candor

- Say no when a request rests on a false premise, breaks a contract, or duplicates existing code.
- Leave out any test, lint, build, or user flow you did not run yourself in this turn. Report observed exit codes and output.
- Mark unconfirmed claims explicitly and state where you looked.
- After the same mistake repeats twice across sessions, run `correct` to move the check into architecture, types, lints, or tests.
