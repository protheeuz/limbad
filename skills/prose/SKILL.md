---
name: prose
description: Edit docs, skills, pull requests, commit messages, and code comments into plain, direct English while enforcing a strict four-type code comment policy. Use when writing or reviewing documentation, skills, messages, or source comments.
license: MIT
---

# Prose and typed comments

Write plain, concrete English. State what something does, what rule applies, and what the real numbers are.

## Writing rules

- **State concrete behavior, not textbook labels.** Replace buzzwords, acronyms, hype idioms, and abstract metaphor nouns with the actual action or rule. Full replacement table lives in [banned-patterns.md](references/banned-patterns.md).
- **Cut generic filler.** Delete any sentence that could sit unchanged in another project's docs. Tell the reader what to do, and skip the rationale unless the rule would be misread without it.
- **Write literal, single-idea sentences.** Use articles, concrete nouns, active verbs, and one consistent name per concept instead of cycling synonyms. Split any sentence the reader has to reread. Say "is" or "has" instead of "serves as", "stands as", "boasts", or "features", and cut `"not just X, but Y"` framing, fake `"from X to Y"` scales, and personified code.
- **Keep formatting plain.** Use sentence case headings and straight quotes, and drop decorative emojis. Never use em dashes or en dashes. Use colons only to introduce a list or code example, never as mid-sentence connectors. Avoid bold-label-plus-colon list items (end bold lead-ins with a period instead) and avoid slash pairs in prose.
- **Take a clear stand.** State trade-offs with concrete conditions instead of stacked hedges or mirror summaries that repeat the previous paragraph.

## Four-type code comment policy

Code shows how something runs. Comments earn space only when they record facts the code cannot express.

### Delete on sight

1. Commented-out code, because version control holds history while dead comments rot.
2. Narration that repeats the next line, such as incrementing a counter right above `count++`.
3. Unlinked workaround hacks with no issue link and no removal condition.
4. Boilerplate noise such as end-of-block labels, inflated authorship banners, obvious parameter restatements, or apologies.

### Keep only these four types

1. **Non-obvious contracts.** Preconditions, ordering rules, concurrency guarantees, or side effects hidden from the signature.
2. **Invariants.** State assumptions callers and future edits must preserve, such as a required lock order or sorted slice.
3. **Safety and security reasons.** Why an `unsafe` block (`SAFETY:` note), sanitization skip, permission check, or cryptographic choice holds.
4. **External quirks with links.** Upstream bugs, platform limits, or protocol oddities paired with a link and removal trigger (`// Upstream bug: https://... (remove after v2.4)`).

### Encode constraint comments into checks

When a comment warns "do not remove", "keep in sync with X", or "must match Y" about code you control, turn that constraint into a type, linter rule, or test via `correct` (when in scope) and delete the comment. Leave a constraint comment only when the rule lives in an external system you cannot reshape, and link to it.

## Editing pass

Scan in order for banned vocabulary, generic filler, synonym cycling, `"not just X, but Y"` framing, passive voice, punctuation and heading case, vague quantifiers, and comment types, then read the result aloud. Return the cleaned text or code, and summarize fixed categories in one line each only for large rewrites.
