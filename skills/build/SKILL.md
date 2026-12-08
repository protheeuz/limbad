---
name: build
description: Write the smallest correct code change by skipping unneeded work, cutting dead paths before adding branches, and scripting bulk edits. Use when writing, modifying, or refactoring production code.
license: MIT
---

# Build

Write the smallest correct change that solves the real problem. Read the code before editing, and never trade correctness for fewer lines.

## Do less before you write more

Trace the real data flow and check callers first, then stop at the first option that holds:

1. **Skip it.** Leave out work nobody needs yet and note it in one line.
2. **Reuse what exists.** Check nearby helpers, types, and widgets before writing a second copy.
3. **Use the standard library.** Reach for built-ins before rolling your own.
4. **Use the platform.** Let HTML, CSS, SQL constraints, or OS calls do the work instead of app glue.
5. **Use installed packages.** Check the lockfile before adding a new dependency.
6. **Stop at one clear expression.** If one readable line covers every edge case, stop there.
7. **Write boring code.** Keep the solution plain and direct for the real requirements.

Never trim away boundary validation, data-loss guards, security checks, accessibility basics, or requested behavior.

## Cut before you add

- Remove dead code, flags, branches, or pass-through wrappers first to simplify the path you are changing.
- Fix a shared bug at its common cause once instead of patching every caller.
- When two repo patterns conflict, follow the newer tested pattern and flag the old one for cleanup instead of blending both.

## Keep diffs surgical

- Edit only files the task requires. Never reformat or rewrite unrelated code in the same diff.
- Delete imports, helpers, and variables orphaned by your edits. Report pre-existing dead code instead of silently deleting it.
- Match existing repo conventions even when you prefer another style.
- Mark deliberate shortcuts with a ceiling comment (for example, `// linear scan; add an index past 10k items`).

## Script bulk changes

Stop hand-editing once a mechanical change hits five or more call sites or files:

- Write a small deterministic script or AST codemod for bulk renames, migrations, and repetitive edits.
- Make scripts and data migrations idempotent so running twice yields the same state as running once.
- Keep deterministic rules (parsing, routing, retries, status checks) in code rather than prompts.

## Leave proof behind

Leave a runnable test or check at the real seam for every non-trivial branch, parser, state transition, money path, or security check. At multi-step checkpoints, report what is done, what you verified, and what remains. Leave out anything you did not run.
