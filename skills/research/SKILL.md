---
name: research
description: Verify technical questions against primary sources such as official docs, specs, upstream source code, and real command output, recording canonical URLs and explicit unconfirmed gaps. Use when gathering API facts, checking version behavior, or surveying unfamiliar tools.
license: MIT
---

# Research

Answer technical questions from primary evidence, never from memory or secondhand summaries.

## Primary sources only

Trace every factual claim to the authority that owns it:

- **Acceptable evidence.** Official documentation, language and protocol specs (RFCs, OpenAPI schemas), upstream source code, release notes, and observed CLI or API output.
- **Leads only, never proof.** Blog summaries, forum replies, undated tutorials, and cached training memory. Use them only to locate the primary source.

## Match worker count to scope

Inspect 1 or 2 docs or source files directly in the current session. For broader questions, spawn 1 to 3 read-only `planner` workers with distinct sub-questions so the main context stays light, then verify every cited path and URL yourself before adopting it.

## Write down findings

Save durable research as one Markdown file in the repo's research directory, defaulting to `docs/research/<topic>.md`, and print the path. Return quick one-off answers directly unless the user asks for a file.

```markdown
# <Topic>

**Question:** Exact question investigated.
**Date:** YYYY-MM-DD

## Confirmed findings
- Claim backed by [Source title](https://canonical-url) or `path/to/file#L10-L25`.

## Trade-offs and recommendations
Direct recommendation tied to project constraints, with exact conditions.

## Unconfirmed
- Claim or behavior that could not be verified, plus every location checked.
```

## Non-negotiable checks

- Cite canonical URLs or exact repo paths and line numbers for every non-trivial claim.
- Never extrapolate behavior across major releases without reading the target version's docs or source.
- Always include an `Unconfirmed` section, writing `None` only when every claim in scope was directly verified.
