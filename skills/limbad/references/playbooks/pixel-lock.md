# Pixel-lock playbook

**You own visual equivalence. Lock the baseline pixels first, freeze nondeterminism, and never edit the baseline to make a diff green.**

## Active skills (max 3)

- `verify`
- `build`
- `fanout` (include when migrating independent components in parallel worktrees)

## Flow

1. **Freeze noise and capture the baseline (`planner` with `verify`).** Before touching one line of migration code, build a visual diff harness that captures the current UI across its real states (default, hover or focus, loading, empty, error, dark and light if supported). Freeze nondeterministic sources up front: pin viewport size, device pixel ratio, fonts, fixed clock or seed data, disabled animations, and masked dynamic cursors or timestamps. Treat this baseline as read-only spec.
2. **Hold the anti-shortcut rules.** Never alter the baseline capture, weaken diff thresholds, or reshape the component API just to clear a pixel delta. If the baseline itself looks broken or outdated, stop and ask the user before changing it.
3. **Migrate shared primitives first (`coder` with `build`).** Ship shared tokens, typography, and base layout primitives in one blocking pass before fanning out.
4. **Migrate one component at a time.** For independent components, parallelize across isolated worktrees via `fanout` (`Slice`), one owner per component. Keep changes strictly visual or structural without sneaking in product behavior shifts.
5. **Prove zero pixel delta (`coder` with `verify`).** Run the image diff on the real target surface after every component. Treat any nonzero pixel delta as a failure, inspect the diff image to locate the layout, font, spacing, or color shift, and loop until the diff hits zero.
6. **Review and ship.** Review clean diffs component by component or in small coherent batches, attaching before, after, and diff artifacts.

**Reply:** List migrated components, pixel-diff verdicts with artifact paths, baseline harness location, and any remaining components or approved visual changes.
