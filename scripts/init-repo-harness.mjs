#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function parseArgs(argv) {
  const opts = {
    target: process.cwd(),
    verifyApp: null,
    dryRun: false,
    force: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--target' && argv[i + 1]) {
      opts.target = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--verify' && argv[i + 1]) {
      opts.verifyApp = argv[i + 1];
      i += 1;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    }
  }
  return opts;
}

function usage() {
  return [
    'Usage: node scripts/init-repo-harness.mjs [options]',
    '',
    'Options:',
    '  --target <dir>       Target repository directory (default: cwd)',
    '  --verify <app-name>  Also scaffold .agents/skills/verify-<app-name>/ + example feature map',
    '  --dry-run            Preview planned files without writing anything',
    '  --force              Overwrite existing files',
    '  -h, --help           Show this help',
  ].join('\n');
}

export function initRepoHarness(opts) {
  const stackRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const templatesDir = path.join(stackRoot, 'templates');
  const targetDir = path.resolve(opts.target);

  if (opts.verifyApp && !APP_SLUG_RE.test(opts.verifyApp)) {
    throw new Error(`Invalid --verify app name "${opts.verifyApp}"; use lowercase kebab-case.`);
  }

  const planned = [
    {
      dest: path.join(targetDir, 'AGENTS.md'),
      content: fs.readFileSync(path.join(templatesDir, 'AGENTS.root.template.md'), 'utf8'),
    },
  ];

  if (opts.verifyApp) {
    const verifyTpl = fs
      .readFileSync(path.join(templatesDir, 'verify-skill.template.md'), 'utf8')
      .replaceAll('<app>', opts.verifyApp);
    const featureTpl = fs.readFileSync(path.join(templatesDir, 'feature-map.template.md'), 'utf8');
    const skillDir = path.join(targetDir, '.agents', 'skills', `verify-${opts.verifyApp}`);
    planned.push(
      { dest: path.join(skillDir, 'SKILL.md'), content: verifyTpl },
      { dest: path.join(skillDir, 'features', 'example.md'), content: featureTpl },
    );
  }

  const actions = [];
  for (const item of planned) {
    const exists = fs.existsSync(item.dest);
    if (exists && !opts.force) {
      actions.push({ status: 'skipped', path: item.dest, reason: 'already exists (pass --force to overwrite)' });
      continue;
    }
    if (opts.dryRun) {
      actions.push({ status: exists ? 'would-overwrite' : 'would-create', path: item.dest });
      continue;
    }
    fs.mkdirSync(path.dirname(item.dest), { recursive: true });
    fs.writeFileSync(item.dest, item.content, 'utf8');
    actions.push({ status: exists ? 'overwritten' : 'created', path: item.dest });
  }
  return actions;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(usage());
    process.exit(0);
  }
  try {
    const actions = initRepoHarness(opts);
    for (const a of actions) {
      const note = a.reason ? ` (${a.reason})` : '';
      console.log(`${a.status}: ${a.path}${note}`);
    }
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}
