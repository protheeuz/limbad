---
name: spec
description: Turn settled requirements into a behavioral specification and independently shippable vertical slices. Use when converting a plan or discussion into a spec, PRD, or implementation ticket list.
license: MIT
---

# Spec and vertical slices

Turn an agreed plan into a behavioral specification and shippable vertical slices. Never re-interview settled choices; ask only when a blocking gap remains.

## Behavioral specification

1. Read the codebase, `CONTEXT.md`, and relevant ADRs first so names match existing domain terms.
2. Pick public test seams up front (fewer, higher-level seams cost less to maintain) and confirm them with the user before writing tickets.
3. Describe observable behavior instead of stale file paths or line numbers:

```markdown
## Problem statement
What fails or is missing today from the user's view.
## Desired behavior
System behavior once shipped, including edge cases and error states.
## User stories
1. As a <role>, I want <capability>, so that <outcome>.
## Interface decisions
Affected modules, contracts (types, schemas, API shapes), and settled trade-offs.
## Verification seams
Public test seams, repo prior art, and the real-environment end-to-end check.
## Out of scope
Explicit exclusions so builders do not expand scope.
```

## Thin vertical slices

Split the spec into thin vertical slices cutting end to end across schema, logic, interface, and tests rather than horizontal layer tickets. The sign you sliced horizontally is a ticket that cannot be verified or demoed on its own.

- Label every slice `AFK` (self-contained, safe for unattended runs) or `HITL` (needs human review, UX judgment, or external access). Prefer `AFK` where safe.
- List explicit `Blocked by` edges and the user stories covered.
- Show the numbered slice list (title, label, blocked by, stories covered) and confirm ordering plus the `AFK` and `HITL` split with the user before creating tickets.

```markdown
## Parent
#<parent-id> (omit if standalone)
## What to build
End-to-end behavior delivered by this slice.
## Acceptance criteria
- [ ] Verifiable behavioral check
## Blocked by
- #<issue-id> (or None)
```

When creating tracker issues, file blockers first so dependent tickets cite real IDs, and never close or alter the parent issue.
