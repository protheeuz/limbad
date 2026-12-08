# Feature map for <area name>

Keep this file short and factual. Update it whenever selectors, auth steps, or startup quirks change.

## Sub-features

- `<sub-feature 1>` describes the capability and expected empty, loaded, and error states.
- `<sub-feature 2>` describes the capability and expected states.

## How to get to it (user POV)

1. Confirm build freshness via `doctor` and start the isolated dev server on `http://127.0.0.1:<PORT>`.
2. Sign in as `<seed-user>` or set `<precondition>`.
3. Open `<URL, route, or menu path>` or run `<cli-command>`.

## Driving it

- **Inputs and fixtures.** `<fixture path or test payload>`.
- **Actions.** `<click target, HTTP request, or CLI flags>`.
- **Observable end-state checks.** Never use arbitrary `sleep`. Wait for `<HTTP 200, DOM text, DB row, or stdout line>` and confirm `<secondary effect or persistence across reload>`.

## Gotchas

- **Auth and session quirks.** `<note>`.
- **Required feature flags or seed data.** `<note>`.
- **Async timing or caching behavior.** `<note>`.
