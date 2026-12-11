<!-- markdownlint-disable MD033 -->
<!-- markdownlint-disable MD041 -->

<img align="right" width="250" src="assets/limbad.png" alt="Limbad logo" />

<h1 align="center">limbad</h1>

<div align="center">
	<div>
		<a href="https://github.com/protheeuz/limbad/releases">
			<img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fprotheeuz%2Flimbad%2Fmain%2Fplugin.json&query=%24.version&prefix=v&label=Version&color=blue" alt="Current Limbad version" />
		</a>
		<a href="https://github.com/protheeuz/limbad/actions/workflows/ci.yml">
			<img src="https://img.shields.io/github/actions/workflow/status/protheeuz/limbad/ci.yml?branch=main&label=CI" alt="CI status" />
		</a>
		<a href="https://github.com/protheeuz/limbad/actions/workflows/release.yml">
			<img src="https://img.shields.io/github/actions/workflow/status/protheeuz/limbad/release.yml?label=Release" alt="Release status" />
		</a>
		<a href="#skills">
			<img src="https://img.shields.io/badge/Skills-24_core_%2B_3_optional-brightgreen" alt="Limbad skill count" />
		</a>
		<a href="https://github.com/protheeuz/limbad/blob/main/LICENSE">
			<img src="https://img.shields.io/github/license/protheeuz/limbad.svg?label=License&color=informational" alt="Limbad license" />
		</a>
	</div>
</div>

<br/>

say less. show the work. prove it runs.

this is an opinionated personal setup. i wrote the skills, playbooks, and checks that actually fit how i build my own projects, and i put them on github so it is easy to pull into any repo without copy-pasting files around. mostly, i just wanted a single home to keep it. if you find it useful, take what works and throw out the rest.

there's a growing pile of ai-generated code that compiles, passes a mocked unit test, and breaks the moment a real user touches it. volume without proof is noise. if you want to move fast with coding agents, make the repo check its own rules first, then keep the instructions that are left short, direct, and tested.

**limbad is what i use day to day.** twenty-four focused skills, eleven playbooks, starter templates, and opt-in hooks built around one habit. skip the "software factory" hype of blind multi-agent assembly lines. push every rule you can into six deterministic layers in the repo (codebase shape, static analysis, testing, formal methods, runtime checks, and fast feedback loops), keep the seventh layer of agent judgment thin and empirically tested, and tend the codebase regularly so weeds never multiply.

**one stack, any agent.** models and editors churn every few months. limbad sticks to plain `agentskills.io` markdown, never hardcodes vendor model names, and ships root manifests plus thin adapters for Antigravity, Claude Code, Cursor, Codex, Gemini CLI, and OpenCode.

**small enough to stay sharp.** stuffing dozens of skill files into one turn slows agents down and makes them drop instructions in the middle. every core skill stays compact, playbooks load at most three skills per task, and the seven heavy skills stay manual-only so everyday chats stay light.

fork it. cut what you don't need. make it yours. PRs are welcome!

## install

across Codex, Claude Code, Cursor, OpenCode, and Gemini CLI:

```bash
npx skills add protheeuz/limbad
```

grab a single optional skill only when you need it:

```bash
npx skills add https://github.com/protheeuz/limbad/tree/main/optional-skills/triage
```

update everything later with `npx skills update`.

in Antigravity:

```bash
agy plugin install https://github.com/protheeuz/limbad
# or from a local checkout
agy plugin install /path/to/limbad
```

in Claude Code:

```bash
claude plugin marketplace add protheeuz/limbad
claude plugin install limbad@limbad
```

in Cursor, install from `.cursor-plugin/marketplace.json` or run `npx skills add protheeuz/limbad`. in Gemini CLI, run `gemini extensions install https://github.com/protheeuz/limbad`.

## get started

two steps:

1. install limbad into your agent with one of the commands above.
2. run [`/limbad`](./skills/limbad/SKILL.md) whenever a task needs real engineering rigor, or let the seventeen everyday skills trigger on their own when the situation fits.

new to a repo and want a clean root `AGENTS.md` plus a local verify skill? run `node scripts/init-repo-harness.mjs --target /path/to/repo --verify my-app --dry-run` first, inspect what it prints, then drop `--dry-run`.

not sure which skill to pick? ask `/limbad` how a task should be handled. when you ask a routing question, it answers with a starter prompt and does not start editing your files.

## usage

start a real task with [`/limbad`](./skills/limbad/SKILL.md). it picks one of eleven playbooks, runs a four-line checkpoint before editing, keeps active context to three skills or fewer, and checks the finished diff in a fresh review pass.

### just use [`/limbad`](./skills/limbad/SKILL.md)

this is the main shortcut when you want disciplined work end to end:

```
/limbad the checkout drawer freezes when you swipe down mid-request. repro first, then fix and verify.
```

```
/limbad split this handler into clean layers, keep the diff minimal, and prove behavior didn't change.
```

```
/limbad run this migration unattended until all checks pass, log every decision, and stop if three tries revert in a row.
```

<details>
<summary>the eleven playbooks</summary>

| playbook | for |
| :--- | :--- |
| [feature](./skills/limbad/references/playbooks/feature.md) | new or changed behavior built from a named data shape with separate review. |
| [bug-fix](./skills/limbad/references/playbooks/bug-fix.md) | reproduce a defect, isolate the root cause, fix it once, and prove it on the real app. |
| [refactor](./skills/limbad/references/playbooks/refactor.md) | reshape code without changing behavior, keeping the diff only if it makes the code easier to read. |
| [pixel-lock](./skills/limbad/references/playbooks/pixel-lock.md) | migrate UI components against a read-only visual baseline with frozen noise and zero pixel delta. |
| [investigation](./skills/limbad/references/playbooks/investigation.md) | a read-only question answered from real files, history, and primary docs. |
| [perf-hillclimb](./skills/limbad/references/playbooks/perf-hillclimb.md) | measure a real baseline, change one variable at a time, and keep only verified wins. |
| [autonomous](./skills/limbad/references/playbooks/autonomous.md) | long or unattended work with a checkable done condition, TSV decision log, and a three-revert stop rule. |
| [pr-ship](./skills/limbad/references/playbooks/pr-ship.md) | clean commits, fresh review, real verification proof, and a concise PR briefing. |
| [ship-train](./skills/limbad/references/playbooks/ship-train.md) | parallel off-trunk PR delivery with independent verifiers, `patch-id` rebase checks, paired quality brakes, and gated landing. |
| [garden](./skills/limbad/references/playbooks/garden.md) | periodic codebase hygiene scanning suppressions, skipped tests, past bug commits, and prose bloat, pulling up to three weeds per pass. |
| [eval](./skills/limbad/references/playbooks/eval.md) | blind three-way comparison to prove whether a rule or skill actually helps on real tasks. |

</details>

all subagents spawned from a playbook read [`worker.md`](./skills/limbad/references/worker.md) first. routine compile, lint, and test fixes reuse the warm session to keep prompt caches hot. read fanout, isolated worktrees, diff reviews, and stuck loops after four failed edits on one file spawn fresh.

models are never hardcoded. skills speak in three roles: `planner` (heavy reasoning for framing, callers, seams, and root-cause plans), `coder` (faster tier for small edits and fix loops), and `reviewer` (heavy reasoning in a clean context that never wrote the patch). see [docs/harness/](./docs/harness/antigravity.md) for how each client maps tools and roles: [Antigravity](./docs/harness/antigravity.md), [Claude Code](./docs/harness/claude-code.md), [Cursor](./docs/harness/cursor.md), and [Codex](./docs/harness/codex.md).

## skills

seventeen everyday skills can fire on their own when the task calls for them (`autopsy`, `benchmark`, `build`, `catchup`, `correct`, `debug`, `design`, `explain`, `frame`, `grill`, `prose`, `research`, `review`, `ripples`, `spec`, `tdd`, `verify`). seven heavyweight skills (`limbad`, `eval-harness`, `fanout`, `campaign`, `formal-verify`, `poke`, `garden`) set `disable-model-invocation: true` and Codex's `allow_implicit_invocation: false` so an agent never launches parallel worktrees, adversarial runs, repo-wide gardening, blind evals, or formal checks unless you ask:

```
/explain why does the router suppress session refresh events during active checkout flows?
```

```
/correct agents keep calling fetch without a timeout signal. make that impossible in this repo.
```

```
/fanout try two competing state shapes for background sync in isolated worktrees and score them blind.
```

<details>
<summary>all twenty-four core skills</summary>

| skill | reach for it when |
| :--- | :--- |
| [`limbad`](./skills/limbad/SKILL.md) | you want the main router to pick a playbook, split planner, coder, and reviewer roles, and cap loaded skills at three. explicit only. |
| [`frame`](./skills/frame/SKILL.md) | a prompt feels vague and you want sharper goals, real repo grounding, or the exact technical names before touching code. |
| [`grill`](./skills/grill/SKILL.md) | product or design trade-offs are unclear and you want one pointed question at a time with a recommended call. |
| [`design`](./skills/design/SKILL.md) | you are touching more than one file or boundary and want callers mapped, domain terms settled, and the [ten-step call-graph flow](./skills/design/references/call-graph-flow.md) drawn first. |
| [`spec`](./skills/spec/SKILL.md) | a messy thread needs a written behavioral spec split into thin end-to-end slices. |
| [`build`](./skills/build/SKILL.md) | you are writing code and want the smallest diff that holds, dead paths cut first, and scripts for bulk edits. |
| [`debug`](./skills/debug/SKILL.md) | something is broken, slow, or flaky and you want a real repro, a tested premise, and a regression check before shipping. |
| [`autopsy`](./skills/autopsy/SKILL.md) | you are staring at a live slowdown, memory leak, hang, `.cpuprofile`, `.heapsnapshot`, or crash dump and want a queried diagnosis without flooding context. |
| [`benchmark`](./skills/benchmark/SKILL.md) | you are about to claim a speedup, latency, or memory number and want eight falsification checks plus a [profiler guide](./skills/benchmark/references/profilers.md) first. |
| [`tdd`](./skills/tdd/SKILL.md) | you want failing tests at public seams first without mock-heavy unit noise or weakened assertions during bug fixes. |
| [`verify`](./skills/verify/SKILL.md) | you want a project-local verify skill with doctor checks, worktree isolation, scoped feature maps, and a periodic [upkeep audit](./skills/verify/references/upkeep.md). |
| [`review`](./skills/review/SKILL.md) | you want a fresh reviewer who never wrote the patch to check repo rules first, the written spec second, and press on weak designs. |
| [`ripples`](./skills/ripples/SKILL.md) | you do not fully trust a diff and want downstream fallout beyond grep checked against a five-rung proof ladder with running code. |
| [`poke`](./skills/poke/SKILL.md) | you want adversarial workers trying to break a risky diff or design in isolated worktrees where only proven repros survive. explicit only. |
| [`explain`](./skills/explain/SKILL.md) | you want to know why code exists from real history, trace a subsystem, or build a concrete mental model without fluff. |
| [`catchup`](./skills/catchup/SKILL.md) | you stepped away or opened a fresh session and want what changed, what failed before, and only the calls waiting on you. |
| [`fanout`](./skills/fanout/SKILL.md) | independent work splits cleanly across isolated worktrees, or a hard-to-reverse choice needs two real prototypes judged blind. explicit only. |
| [`campaign`](./skills/campaign/SKILL.md) | a large or unattended goal needs a checkable done bar, a TSV [decision-log.mjs](./skills/campaign/scripts/decision-log.mjs) ledger, and an automatic stop after three reverted tries. explicit only. |
| [`formal-verify`](./skills/formal-verify/SKILL.md) | ordinary tests miss subtle interleavings in sync engines, locks, parsers, or ledgers and you need stateful property tests, TLA+, Quint, Z3, or Lean 4 with isolated mutation checks. explicit only. |
| [`correct`](./skills/correct/SKILL.md) | an agent repeated the same mistake twice and you want to fix it in architecture, types, lints, or tests instead of adding another prose rule. |
| [`garden`](./skills/garden/SKILL.md) | you want a scheduled repo hygiene pass scanning suppressions, skipped tests, past bug commits, and prose weight with `garden-scan.mjs`, pulling up to three high-leverage weeds. explicit only. |
| [`research`](./skills/research/SKILL.md) | you need API facts or version behavior checked against official docs, specs, or upstream code with every unconfirmed gap named. |
| [`prose`](./skills/prose/SKILL.md) | docs, skills, pull requests, or comments sound like inflated ai filler and need plain English ([banned patterns](./skills/prose/references/banned-patterns.md)) and strict four-type code comments. |
| [`eval-harness`](./skills/eval-harness/SKILL.md) | you suspect instructions or skills are dead weight and want a blind three-way test on real tasks to cut what fails to help. explicit only. |

</details>

<details>
<summary>three optional skills (install only when needed)</summary>

| skill | reach for it when |
| :--- | :--- |
| [`triage`](./optional-skills/triage/SKILL.md) | you manage GitHub issues and external PRs and want label-driven triage with durable briefs and `.out-of-scope/` notes. |
| [`handoff`](./optional-skills/handoff/SKILL.md) | you want to pack an active session into a short handoff note for a fresh agent. |
| [`write-a-skill`](./optional-skills/write-a-skill/SKILL.md) | you are writing a new skill and want it short, direct, and compliant with `agentskills.io`. |

</details>

## companion skills (not vendored here)

two great third-party skills pair well with limbad. install them straight from upstream so you keep their updates and licenses intact:

```bash
# source-first security audits (Cloudflare, MIT)
npx skills add cloudflare/security-audit-skill

# visual taste extraction into code canvases (Julien Thibeaut, MIT)
npx skills add ibelick/skills -s extract-taste
```

## why twenty-four skills instead of sixty?

splitting twenty-four habits into twenty-four tiny skill files looks tidy in a folder tree, then burns tool turns and context every time a worker has to open six files before editing one line. limbad folds those habits directly into `design`, `build`, `debug`, `tdd`, and `correct` so every core skill stands on its own.

the other difference is invocation. hiding every skill behind manual slash commands stops everyday guardrails like `benchmark`, `ripples`, and `autopsy` from catching mistakes when you forget to type a command. limbad hides only the seven heavy orchestration, adversarial, gardening, and formal skills, and leaves the seventeen everyday ones discoverable.

## hooks and scripts

hooks ship **off by default** (there is no root `hooks.json`). copy or merge the wrapper for your client from `hooks/` (`antigravity.hooks.json`, `claude-code.hooks.json`, `cursor.hooks.json`, or `codex.hooks.json`) when you want them:

- `scripts/hook-loop-guard.mjs` counts repeated edits on the same file and tells the agent to stop and replan once it hits `LIMBAD_LOOP_THRESHOLD` (default `4`).
- `scripts/hook-test-guard.mjs` warns whenever an edit touches a test file (`LIMBAD_TEST_GUARD_MODE=warn` by default, set `deny` to hard-block test edits during bug fixes).
- `scripts/hook-telemetry.mjs` logs which skills and root docs actually get opened to `.limbad-telemetry.jsonl`, and `--report` lists zero-hit skills you can prune.

every script runs on Node.js 18+ with zero external packages:

```bash
# check manifests, skill limits, relative links, vendor slugs, and prose style
node scripts/validate-stack.mjs

# check or sync manifest versions, marketplace skill lists, and README badges
node scripts/sync-metadata.mjs --check
node scripts/sync-metadata.mjs --write

# run all script tests
node --test scripts/test-scripts.mjs

# scaffold AGENTS.md and a local verify skill in another repo
node scripts/init-repo-harness.mjs --target /path/to/repo --verify my-app --dry-run

# see which skills never get read
node scripts/hook-telemetry.mjs --report .limbad-telemetry.jsonl

# write and compact a campaign decision ledger
node skills/campaign/scripts/decision-log.mjs --file .limbad-campaign.tsv --start "Migrate parser"
node skills/campaign/scripts/decision-log.mjs --file .limbad-campaign.tsv --digest --max-chars 4000

# guard multi-PR rebases and inspect PR queue status
node scripts/pr-train.mjs trunk-check --base origin/main --head HEAD
node scripts/pr-train.mjs patch-id --verdict-base <old-base> --verdict-head <old-head> --base origin/main --head HEAD
node scripts/pr-train.mjs status --pr 12 --pr 15

# scan repo health (prose weight, lint suppressions, skipped tests, unlinked TODOs, recent fixes)
node scripts/garden-scan.mjs --target .
node scripts/garden-scan.mjs --target . --baseline .garden-baseline.json
```

## make it yours

limbad is a starting point, not doctrine. run `node scripts/validate-stack.mjs` after editing any skill so broken links, oversized files, vendor model slugs, and AI filler get caught before they merge. if a rule in your repo keeps failing, run `/correct` to turn it into a type, linter, or test, then delete the prose. if you are not sure a skill still earns its place, run `/eval-harness` on a real task and cut whatever loses.

## credits

limbad stands on a lot of generous open work:

- [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan (`@poteto`) inspired the direct voice, verification bar, and playbook layout.
- [mattpocock/skills](https://github.com/mattpocock/skills) by Matt Pocock provided the basis for `optional-skills/triage/` and `skills/debug/scripts/hitl-loop.template.sh` (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)), and shaped `grill`, `debug`, `spec`, `design`, and `review`.
- [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) and [ibelick/skills](https://github.com/ibelick/skills) are recommended upstream companion skills rather than vendored copies.
- open write-ups from Mitchell Hashimoto, OpenAI, Anthropic, Birgitta Böckeler, LangChain, Andrej Karpathy, the `ponytail` minimalism checklist, and Wikipedia's "Signs of AI writing" guide informed the rules and defaults.

## license

[MIT](LICENSE). third-party MIT attributions live in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
