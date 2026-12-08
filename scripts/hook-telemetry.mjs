#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractEditedFilePath, extractSessionKey } from './hook-loop-guard.mjs';

const TRACKED_DOC_BASENAMES = new Set(['AGENTS.md', 'CLAUDE.md', 'DESIGN-THINKING.md', 'CONTEXT.md']);

function parseArgs(argv) {
  let reportMode = false;
  let reportPath = null;
  let skillsDir = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--report') {
      reportMode = true;
      if (argv[i + 1] && !argv[i + 1].startsWith('--')) {
        reportPath = argv[i + 1];
        i += 1;
      }
    } else if (argv[i] === '--skills-dir' && argv[i + 1]) {
      skillsDir = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { reportMode, reportPath, skillsDir };
}

function readStdin() {
  if (process.stdin.isTTY) return '';
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

export function classifyTrackedRead(filePath) {
  if (!filePath || typeof filePath !== 'string') return null;
  const normalized = filePath.replace(/\\/g, '/');
  const base = path.posix.basename(normalized);
  if (base === 'SKILL.md') {
    const parent = path.posix.basename(path.posix.dirname(normalized));
    return { kind: 'skill', name: parent || 'unknown', path: normalized };
  }
  if (TRACKED_DOC_BASENAMES.has(base)) {
    return { kind: 'doc', name: base, path: normalized };
  }
  return null;
}

function discoverInstalledSkills(repoRoot, explicitSkillsDir) {
  const names = new Set();
  const dirs = explicitSkillsDir
    ? [explicitSkillsDir]
    : [path.join(repoRoot, 'skills'), path.join(repoRoot, 'optional-skills')];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && fs.existsSync(path.join(dir, entry.name, 'SKILL.md'))) {
        names.add(entry.name);
      }
    }
  }
  return [...names].sort();
}

export function buildTelemetryReport(logPath, repoRoot, explicitSkillsDir) {
  const skillHits = new Map();
  const docHits = new Map();
  let totalEvents = 0;

  if (fs.existsSync(logPath)) {
    const lines = fs.readFileSync(logPath, 'utf8').split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      let row;
      try {
        row = JSON.parse(line);
      } catch {
        continue;
      }
      totalEvents += 1;
      if (row.kind === 'skill' && row.name) {
        skillHits.set(row.name, (skillHits.get(row.name) || 0) + 1);
      } else if (row.kind === 'doc' && row.name) {
        docHits.set(row.name, (docHits.get(row.name) || 0) + 1);
      }
    }
  }

  const allSkills = discoverInstalledSkills(repoRoot, explicitSkillsDir);
  const zeroHitSkills = allSkills.filter((name) => !skillHits.has(name));

  return {
    logPath,
    totalEvents,
    skillHits: [...skillHits.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    docHits: [...docHits.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    zeroHitSkills,
  };
}

function formatReport(report) {
  const lines = [];
  lines.push(`Limbad Telemetry Report (${report.logPath})`);
  lines.push(`Total logged reads: ${report.totalEvents}`);
  lines.push('');
  lines.push('Skill reads:');
  if (report.skillHits.length === 0) {
    lines.push('  (none)');
  } else {
    for (const [name, count] of report.skillHits) {
      lines.push(`  ${name}: ${count}`);
    }
  }
  lines.push('');
  lines.push('Doc reads:');
  if (report.docHits.length === 0) {
    lines.push('  (none)');
  } else {
    for (const [name, count] of report.docHits) {
      lines.push(`  ${name}: ${count}`);
    }
  }
  lines.push('');
  lines.push('Zero-hit skills (prune candidates):');
  if (report.zeroHitSkills.length === 0) {
    lines.push('  (none)');
  } else {
    for (const name of report.zeroHitSkills) {
      lines.push(`  - ${name}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

function main() {
  const { reportMode, reportPath, skillsDir } = parseArgs(process.argv.slice(2));
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

  if (reportMode) {
    const resolvedLog = path.resolve(reportPath || process.env.LIMBAD_TELEMETRY_LOG || '.limbad-telemetry.jsonl');
    const report = buildTelemetryReport(resolvedLog, repoRoot, skillsDir);
    process.stdout.write(formatReport(report));
    return;
  }

  const raw = readStdin().trim();
  if (!raw) {
    process.stdout.write('{}\n');
    return;
  }
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.stdout.write('{}\n');
    return;
  }

  const filePath = extractEditedFilePath(payload);
  const tracked = classifyTrackedRead(filePath);
  if (tracked) {
    const baseDir = typeof payload.cwd === 'string' && payload.cwd ? payload.cwd : process.cwd();
    const logPath = process.env.LIMBAD_TELEMETRY_LOG
      ? path.resolve(process.env.LIMBAD_TELEMETRY_LOG)
      : path.join(baseDir, '.limbad-telemetry.jsonl');
    const entry = {
      ts: new Date().toISOString(),
      sessionId: extractSessionKey(payload, null),
      kind: tracked.kind,
      name: tracked.name,
      path: tracked.path,
    };
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `${JSON.stringify(entry)}\n`);
  }

  process.stdout.write('{}\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
