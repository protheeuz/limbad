# Banned prose and comment patterns

Reference table for the `prose` skill. Replace banned terms and patterns on sight in docs, skills, pull requests, commit messages, and code comments.

## Banned textbook labels and coined jargon

State the concrete behavior directly instead of dropping a label:

| Remove | Write instead |
| :--- | :--- |
| YAGNI | Build only what the current task requires; delete speculative abstractions. |
| DRY | Extract shared logic only when two callers share the same rule and change together. |
| SOLID | Name the exact coupling or boundary bug in the code. |
| Clean Architecture | Name the real layers and import direction in this repo. |
| tracer-bullet | One thin end-to-end slice that runs from entry point to storage. |
| reasoning sandwich | Plan carefully, edit cleanly, then verify in a fresh context. |
| hybrid test portfolio | Unit, property, integration, and thin end-to-end tests matched to risk. |
| Read-Only Test Guard | Never weaken or delete existing test assertions during bug fixes or refactors. |
| abort valve, circuit breaker | Stop after three reverted tries in a row, write down why, and ask the operator. |
| epistemic tags | Mark what came from the record, what you inferred, and what is missing. |
| dual-axis review | Check repo standards first and the written spec second in separate sections. |
| scope parity | Check every file or caller touched by the same rule. |
| provenance gate | Reject a worker's `PASS` if it omits pinned files, commands run, and output. |
| A/B/C ablation | Compare three clean copies of the repo on the same real task and strip labels before grading. |

## Banned abstract metaphor nouns

Replace hollow spatial or physics metaphors with the concrete thing:

| Remove | Write instead |
| :--- | :--- |
| substrate | layer, runtime, storage, base |
| wedge | first slice, entry point, first step |
| vector | path, input, direction |
| nexus | hub, junction, shared point |
| primitive | tool, operation, building block |
| surface | API, interface, screen, boundary |
| scaffolding | starter files, templates, setup |
| paradigm | model, method, style |
| ratchet | hard check, floor, limit |
| flywheel | feedback loop, cycle |
| north star | goal, target |

## Banned AI vocabulary

| Remove | Write instead |
| :--- | :--- |
| delve | examine, read, inspect |
| additionally | also, or start the sentence directly |
| enhance | improve, speed up, tighten |
| showcase | show, demonstrate |
| testament, underscore | proof, show, confirm |
| vibrant | active, busy, concrete adjective |
| serves as, stands as, boasts, features | is, has |
| utilize | use |
| leverage | use, apply |
| comprehensive | complete, full, detailed |
| robust | strong, reliable, stable |
| seamless | smooth, uninterrupted |
| cutting-edge | recent, current, modern |
| innovative | new, different |
| actionable | practical, concrete |
| holistic | overall, complete |
| synergy, synergize | combination, cooperation |
| empower | allow, let, enable |
| ecosystem | system, environment, community |
| game-changer | major change |
| transformative | major, large |
| pivotal | important, central |
| nuanced | detailed, specific |
| in-depth | detailed, thorough |
| foster | support, build, encourage |
| navigate | handle, manage, work through |
| landscape | field, area, environment |
| streamline | simplify, cut steps in |
| crucial, vital | necessary, required, important |
| ensure | check, confirm, verify, make sure |
| address (verb) | fix, handle, answer |
| drive (buzzword verb) | cause, produce, increase |
| impact (verb) | affect, change, reduce |
| journey | process, path, sequence |
| solution | fix, answer, design, method |
| space ("in this space") | field, area, market |
| around ("questions around X") | about, regarding |
| key (generic adjective) | name the specific item, or cut |
| notably, essentially, ultimately, simply | delete or state directly |

## Banned startup and hype idioms

Delete or replace with plain technical phrasing:

- "burn budget", "ship it", "headline result", "production-ready", "de-risk"
- "blast radius" (write "affected modules" or "callers")
- "lever" (write "tool" or "script")
- "anchor", "wiring", "punt", "land", "stand up", "spin up"
- "low-key", "honestly", "vibe", "huge win", "massive", "tee up", "lock in"

## Structural patterns to fix

| Pattern | Fix |
| :--- | :--- |
| Em dashes and en dashes | Split into sentences or use commas or parentheses. |
| Curly quotes and decorative emojis | Use straight quotes (`"` and `'`) and remove decorative emojis. |
| Mid-sentence colons | End the sentence with a period; use colons only before lists or examples. |
| Bold-label-colon list items | Write a plain sentence or end a bold lead-in with a period. |
| Slash pairs in prose | Write "and" or "or" instead of slashed word pairs. |
| Prose arrows | Write out the order in plain words; reserve arrows for code blocks and diagrams. |
| Title case headings | Use sentence case headings everywhere. |
| `"Not just X, but Y"` framing | State the real point directly without contrast padding. |
| Fake scales (`"from X to Y"`) | Use only when X and Y sit on a real measurable range. |
| Synonym cycling | Pick one name per concept and repeat it instead of swapping synonyms. |
| Overloaded sentences | Keep one idea per sentence; split any sentence you have to reread. |
| Personified code and metaphors | State literal mechanics instead of aphorisms or figurative verbs. |
| Rule of three | Keep only the items that matter instead of padding to three. |
| Inflated symbolism | Say what something does, not what it "represents" ("backbone", "cornerstone"). |
| Superficial `-ing` openings | Start with a subject and verb instead of "Building on this..." or "Recognizing that...". |
| Vague attributions | Name the source instead of "studies show" or "experts agree", or cut the claim. |
| Passive voice overuse | Name the actor in active voice when known. |
| Filler openings | Cut "Certainly!", "Great question!", "It is important to note", and "In conclusion". |
| Mirror summaries | State the next decision; never restate the preceding paragraph. |
| Hedge stacking | Use at most one hedge per claim and state the exact condition. |
| Bare "this" | Name the noun right after "this" ("This check fails..." instead of "This fails..."). |
| Vague quantifiers | Replace "various", "numerous", "several", and "a wide range of" with exact counts. |
| Context-free TODOs | Replace `// TODO: fix` with `// TODO(#123): handle empty token; currently returns 500.` |
| Unenforced constraint comments | Convert `// do not remove` or `// keep in sync` into a type, lint, or test via `correct`, then delete the comment. |
