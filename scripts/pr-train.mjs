#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CI_OR_LOCK_PATTERNS = [
  /^\.github\/workflows\//,
  /(^|\/)(package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/,
  /(^|\/)(pubspec\.yaml|pubspec\.lock|Cargo\.toml|Cargo\.lock|go\.mod|go\.sum)$/,
  /(^|\/)(requirements.*\.txt|pyproject\.toml|poetry\.lock|uv\.lock)$/,
  /(^|\/)(Makefile|Dockerfile(\..+)?)$/,
];

function runCmd(bin, args, { cwd, input } = {}) {
  const res = spawnSync(bin, args, {
    cwd,
    input,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  if (res.error) {
    throw new Error(`Failed to run ${bin}: ${res.error.message}`);
  }
  if (res.status !== 0) {
    const detail = (res.stderr || res.stdout || '').trim();
    throw new Error(`${bin} ${args.join(' ')} exited ${res.status}${detail ? `: ${detail}` : ''}`);
  }
  return res.stdout;
}

export function computePatchId({ cwd, base, head }) {
  const diff = runCmd('git', ['diff', '--binary', '--no-color', `${base}...${head}`], { cwd });
  const filesRaw = runCmd('git', ['diff', '--name-only', `${base}...${head}`], { cwd });
  const changedFiles = filesRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (diff.trim().length === 0) {
    return { base, head, patchId: '', changedFiles };
  }

  const out = runCmd('git', ['patch-id', '--stable'], { cwd, input: diff }).trim();
  const patchId = out.split(/\s+/)[0] || '';
  return { base, head, patchId, changedFiles };
}

export function comparePatchIds({ cwd, verdictBase, verdictHead, base, head }) {
  const verified = computePatchId({ cwd, base: verdictBase, head: verdictHead });
  const current = computePatchId({ cwd, base, head });
  const match = verified.patchId.length > 0 && verified.patchId === current.patchId;
  return {
    verdict: match ? 'MATCH' : 'CHANGED',
    match,
    verified,
    current,
  };
}

export function checkTrunkOverlap({ cwd, base, head }) {
  const mergeBase = runCmd('git', ['merge-base', base, head], { cwd }).trim();
  const behindRaw = runCmd('git', ['rev-list', '--count', `${mergeBase}..${base}`], { cwd }).trim();
  const trunkCommitsBehind = Number(behindRaw);

  const trunkFiles = runCmd('git', ['diff', '--name-only', `${mergeBase}..${base}`], { cwd })
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const branchFiles = runCmd('git', ['diff', '--name-only', `${mergeBase}..${head}`], { cwd })
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const branchSet = new Set(branchFiles);
  const overlappingFiles = trunkFiles.filter((f) => branchSet.has(f));
  const ciOrBuildTouched = trunkFiles.filter((f) => CI_OR_LOCK_PATTERNS.some((re) => re.test(f)));

  let status = 'UP_TO_DATE';
  if (trunkCommitsBehind > 0) {
    status = overlappingFiles.length > 0 || ciOrBuildTouched.length > 0
      ? 'REBASE_REQUIRED'
      : 'TRUNK_MOVED_DISJOINT';
  }

  return {
    status,
    base,
    head,
    mergeBase,
    trunkCommitsBehind,
    overlappingFiles,
    ciOrBuildTouched,
  };
}

function summarizeCi(rollup) {
  if (!Array.isArray(rollup) || rollup.length === 0) return 'none';
  let pass = 0;
  let fail = 0;
  let pending = 0;
  for (const item of rollup) {
    const conclusion = (item.conclusion || item.state || '').toUpperCase();
    const status = (item.status || '').toUpperCase();
    if (
      conclusion === 'FAILURE' ||
      conclusion === 'TIMED_OUT' ||
      conclusion === 'CANCELLED' ||
      conclusion === 'ACTION_REQUIRED' ||
      conclusion === 'ERROR'
    ) {
      fail += 1;
    } else if (
      conclusion === 'SUCCESS' ||
      conclusion === 'NEUTRAL' ||
      conclusion === 'SKIPPED'
    ) {
      pass += 1;
    } else if (
      status === 'IN_PROGRESS' ||
      status === 'QUEUED' ||
      status === 'PENDING' ||
      conclusion === 'PENDING' ||
      conclusion === ''
    ) {
      pending += 1;
    } else {
      pending += 1;
    }
  }
  if (fail > 0) return `fail(${fail}/${rollup.length})`;
  if (pending > 0) return `pending(${pending}/${rollup.length})`;
  return `pass(${pass}/${rollup.length})`;
}

export function fetchPrStatus({ cwd, prs, repo }) {
  const fields = [
    'number',
    'title',
    'state',
    'isDraft',
    'baseRefName',
    'headRefName',
    'headRefOid',
    'mergeable',
    'reviewDecision',
    'statusCheckRollup',
  ].join(',');

  return prs.map((pr) => {
    const args = ['pr', 'view', String(pr), '--json', fields];
    if (repo) args.push('--repo', repo);
    const raw = runCmd('gh', args, { cwd });
    const data = JSON.parse(raw);
    return {
      number: data.number,
      title: data.title,
      state: data.isDraft ? `${data.state}(draft)` : data.state,
      base: data.baseRefName,
      headSha: (data.headRefOid || '').slice(0, 8),
      mergeable: data.mergeable || 'UNKNOWN',
      ci: summarizeCi(data.statusCheckRollup),
      reviews: data.reviewDecision || 'NONE',
    };
  });
}

function parseArgs(argv) {
  const [subcommand, ...rest] = argv;
  if (!subcommand || subcommand === '-h' || subcommand === '--help') {
    return { help: true };
  }
  const opts = {
    subcommand,
    cwd: process.cwd(),
    json: false,
    prs: [],
  };

  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    const nextVal = () => {
      if (!rest[i + 1]) throw new Error(`${arg} requires a value`);
      i += 1;
      return rest[i];
    };
    if (arg === '--cwd') opts.cwd = path.resolve(nextVal());
    else if (arg === '--base') opts.base = nextVal();
    else if (arg === '--head') opts.head = nextVal();
    else if (arg === '--verdict-base') opts.verdictBase = nextVal();
    else if (arg === '--verdict-head') opts.verdictHead = nextVal();
    else if (arg === '--pr') opts.prs.push(nextVal());
    else if (arg === '--repo') opts.repo = nextVal();
    else if (arg === '--json') opts.json = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

function printUsage() {
  console.log(
    [
      'Usage:',
      '  node scripts/pr-train.mjs patch-id --base <ref> --head <ref> [--verdict-base <ref> --verdict-head <ref>] [--cwd <dir>] [--json]',
      '  node scripts/pr-train.mjs trunk-check --base <trunk> --head <branch> [--cwd <dir>] [--json]',
      '  node scripts/pr-train.mjs status --pr <num> [--pr <num>...] [--repo owner/repo] [--cwd <dir>] [--json]',
    ].join('\n'),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      printUsage();
      process.exit(0);
    }

    if (opts.subcommand === 'patch-id') {
      if (!opts.base || !opts.head) {
        throw new Error('patch-id requires --base and --head');
      }
      if (opts.verdictBase || opts.verdictHead) {
        if (!opts.verdictBase || !opts.verdictHead) {
          throw new Error('Provide both --verdict-base and --verdict-head together');
        }
        const res = comparePatchIds({
          cwd: opts.cwd,
          verdictBase: opts.verdictBase,
          verdictHead: opts.verdictHead,
          base: opts.base,
          head: opts.head,
        });
        if (opts.json) {
          console.log(JSON.stringify(res, null, 2));
        } else {
          console.log(`${res.verdict}: verified=${res.verified.patchId || 'empty'} current=${res.current.patchId || 'empty'}`);
        }
        process.exit(res.match ? 0 : 2);
      }

      const res = computePatchId({ cwd: opts.cwd, base: opts.base, head: opts.head });
      if (opts.json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`${res.patchId || 'empty'} (${res.changedFiles.length} files)`);
      }
      process.exit(0);
    }

    if (opts.subcommand === 'trunk-check') {
      if (!opts.base || !opts.head) {
        throw new Error('trunk-check requires --base and --head');
      }
      const res = checkTrunkOverlap({ cwd: opts.cwd, base: opts.base, head: opts.head });
      if (opts.json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`${res.status} (trunk ahead by ${res.trunkCommitsBehind} commit(s))`);
        if (res.overlappingFiles.length > 0) {
          console.log(`  overlapping files: ${res.overlappingFiles.join(', ')}`);
        }
        if (res.ciOrBuildTouched.length > 0) {
          console.log(`  ci/build/lock files: ${res.ciOrBuildTouched.join(', ')}`);
        }
      }
      process.exit(res.status === 'REBASE_REQUIRED' ? 2 : 0);
    }

    if (opts.subcommand === 'status') {
      if (opts.prs.length === 0) {
        throw new Error('status requires at least one --pr <num>');
      }
      const rows = fetchPrStatus({ cwd: opts.cwd, prs: opts.prs, repo: opts.repo });
      if (opts.json) {
        console.log(JSON.stringify(rows, null, 2));
      } else {
        console.log('| PR | State | Base | Head | Mergeable | CI | Reviews |');
        console.log('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
        for (const r of rows) {
          console.log(`| #${r.number} | ${r.state} | ${r.base} | ${r.headSha} | ${r.mergeable} | ${r.ci} | ${r.reviews} |`);
        }
      }
      process.exit(0);
    }

    throw new Error(`Unknown subcommand: ${opts.subcommand}`);
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}
