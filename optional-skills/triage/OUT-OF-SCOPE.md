# Out-of-Scope Knowledge Base

The `.out-of-scope/` directory stores durable records of rejected feature requests so maintainers do not re-litigate closed decisions.

## Structure

Store one Markdown file per **concept** (kebab-case), not one file per issue:

```text
.out-of-scope/
  dark-mode.md
  plugin-system.md
  graphql-api.md
```

## File Format

```markdown
# <Concept Name>

One-sentence statement that this project does not support `<concept>`.

## Why This Is Out of Scope

Explain the durable architectural, scope, or maintenance constraint. Avoid temporary excuses ("too busy this quarter"); deferrals are not rejections.

## Prior Requests

- #42: "Add dark mode support"
- #87: "Night theme option"
```

## When to Check

During triage Step 1, read `.out-of-scope/*.md` and match by concept rather than exact keywords. If a new request resembles a prior rejection, surface the file and ask the maintainer whether to confirm (append issue and close), reconsider (remove or update file and triage normally), or treat as distinct.

## When to Write

Write to `.out-of-scope/` **only** when rejecting an **enhancement** issue or enhancement PR as `wontfix`:

- If a matching concept file exists, append the issue or PR to `Prior Requests`.
- Otherwise create `.out-of-scope/<concept>.md`.
- Link the file in the closing comment, then close as `wontfix`.

Never write to `.out-of-scope/` for bugs or for features closed as `wontfix` because they are **already implemented**.
