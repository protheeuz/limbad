#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const COLUMNS = ['ts', 'phase', 'decision', 'why', 'evidence', 'result'];
export const HEADER_LINE = COLUMNS.join('\t');

const FORMULA_PREFIX_RE = /^[=+\-@\t\r\n]/;
const NORMALIZED_FORMULA_RE = /^[=+\-@]/;
const NOTABLE_RESULTS = new Set(['REVERTED', 'BLOCKED', 'ESCALATED', 'NOT VERIFIED', 'INCONCLUSIVE']);

export function sanitizeTsvCell(value) {
  const raw = String(value ?? '').replace(/\0/g, '');
  const startsWithDangerousPrefix = FORMULA_PREFIX_RE.test(raw);
  const flattened = raw.replace(/[\r\n\t]+/g, ' ').trim();
  if (flattened.length === 0) return '';
  if (startsWithDangerousPrefix || NORMALIZED_FORMULA_RE.test(flattened)) {
    return `'${flattened}`;
  }
  return flattened;
}

function formatRow(entry) {
  return COLUMNS.map((col) => sanitizeTsvCell(entry[col] ?? '')).join('\t');
}

export function startLedger(filePath, goal, { force = false, ts = new Date().toISOString() } = {}) {
  const cleanGoal = String(goal ?? '').trim();
  if (!cleanGoal) {
    throw new Error('--start requires a non-empty goal string.');
  }
  const absPath = path.resolve(filePath);
  if (fs.existsSync(absPath) && !force && fs.readFileSync(absPath, 'utf8').trim().length > 0) {
    throw new Error(`Ledger already exists at ${absPath}. Pass --force to overwrite.`);
  }
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  const row = {
    ts,
    phase: 'frame',
    decision: cleanGoal,
    why: 'Campaign initialized',
    evidence: 'none',
    result: 'STARTED',
  };
  fs.writeFileSync(absPath, `${HEADER_LINE}\n${formatRow(row)}\n`, 'utf8');
  return { filePath: absPath, row };
}

export function appendDecision(
  filePath,
  { ts = new Date().toISOString(), phase, decision, why, evidence = 'none', result },
) {
  if (!phase || !String(phase).trim()) throw new Error('--append requires --phase.');
  if (!decision || !String(decision).trim()) throw new Error('--append requires --decision.');
  if (!why || !String(why).trim()) throw new Error('--append requires --why.');
  if (!result || !String(result).trim()) throw new Error('--append requires --result.');

  const absPath = path.resolve(filePath);
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  const needsHeader = !fs.existsSync(absPath) || fs.readFileSync(absPath, 'utf8').trim().length === 0;
  const row = {
    ts,
    phase,
    decision,
    why,
    evidence: evidence ?? 'none',
    result: String(result).trim(),
  };
  const prefix = needsHeader ? `${HEADER_LINE}\n` : '';
  fs.appendFileSync(absPath, `${prefix}${formatRow(row)}\n`, 'utf8');
  return { filePath: absPath, row };
}

export function parseLedger(filePath) {
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Ledger file not found: ${absPath}`);
  }
  const lines = fs
    .readFileSync(absPath, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.length > 0);
  if (lines.length === 0) return [];
  const header = lines[0].split('\t');
  if (header.length !== COLUMNS.length || COLUMNS.some((col, idx) => header[idx] !== col)) {
    throw new Error(`Invalid ledger header in ${absPath}; expected "${HEADER_LINE}".`);
  }
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const parts = lines[i].split('\t');
    const row = {};
    for (let c = 0; c < COLUMNS.length; c += 1) {
      row[COLUMNS[c]] = parts[c] ?? '';
    }
    rows.push(row);
  }
  return rows;
}

function truncateText(text, maxLen) {
  if (text.length <= maxLen) return text;
  if (maxLen <= 16) return text.slice(0, maxLen);
  const head = Math.floor((maxLen - 16) * 0.6);
  const tail = maxLen - 16 - head;
  return `${text.slice(0, head)}\n...[trimmed]...\n${text.slice(text.length - tail)}`;
}

function summarizeArtifact(artifactPath, budgetChars) {
  const absPath = path.resolve(artifactPath);
  if (!fs.existsSync(absPath)) {
    return `- ${artifactPath}: [missing file]`;
  }
  const stat = fs.statSync(absPath);
  const raw = fs.readFileSync(absPath, 'utf8');
  const lineCount = raw.length === 0 ? 0 : raw.split(/\r?\n/).length;
  const excerpt = truncateText(raw.trim(), Math.max(80, budgetChars));
  return `- ${artifactPath} (${stat.size} bytes, ${lineCount} lines):\n\`\`\`text\n${excerpt}\n\`\`\``;
}

export function buildDigest(filePath, { maxChars = 4000, tail = 10, artifacts = [] } = {}) {
  const boundedMax = Math.max(300, Number(maxChars) || 4000);
  const tailCount = Math.max(1, Number(tail) || 10);
  const rows = parseLedger(filePath);

  const startRow = rows.find((r) => r.result.toUpperCase() === 'STARTED') || rows[0];
  const goal = startRow ? startRow.decision : '(empty ledger)';

  const resultCounts = new Map();
  const phaseCounts = new Map();
  let currentRevertStreak = 0;
  let maxRevertStreak = 0;

  for (const row of rows) {
    const resKey = (row.result || 'UNKNOWN').toUpperCase();
    resultCounts.set(resKey, (resultCounts.get(resKey) || 0) + 1);
    const phaseKey = row.phase || 'unspecified';
    phaseCounts.set(phaseKey, (phaseCounts.get(phaseKey) || 0) + 1);
    if (resKey === 'REVERTED') {
      currentRevertStreak += 1;
      if (currentRevertStreak > maxRevertStreak) maxRevertStreak = currentRevertStreak;
    } else if (resKey !== 'STARTED') {
      currentRevertStreak = 0;
    }
  }

  const lines = [];
  lines.push(`# Campaign Digest (${path.basename(filePath)})`);
  lines.push('');
  lines.push(`- **Goal**: ${goal}`);
  lines.push(`- **Total entries**: ${rows.length}`);
  lines.push(
    `- **Results**: ${
      resultCounts.size === 0
        ? 'none'
        : [...resultCounts.entries()].map(([k, v]) => `${k}=${v}`).join(', ')
    }`,
  );
  lines.push(
    `- **Phases**: ${
      phaseCounts.size === 0
        ? 'none'
        : [...phaseCounts.entries()].map(([k, v]) => `${k}=${v}`).join(', ')
    }`,
  );
  lines.push(`- **Revert streak**: current=${currentRevertStreak}, max=${maxRevertStreak}`);

  const notable = rows.filter((r) => NOTABLE_RESULTS.has((r.result || '').toUpperCase()));
  if (notable.length > 0) {
    lines.push('');
    lines.push(`## Failed, Reverted & Blocked (${notable.length})`);
    for (const row of notable.slice(-Math.min(tailCount, 8))) {
      lines.push(`- [${row.result}] (${row.phase}) ${row.decision} | why: ${row.why} | evidence: ${row.evidence}`);
    }
  }

  const recent = rows.slice(-tailCount);
  lines.push('');
  lines.push(`## Recent Entries (last ${recent.length} of ${rows.length})`);
  for (const row of recent) {
    lines.push(`- ${row.ts} [${row.result}] (${row.phase}) ${row.decision} | evidence: ${row.evidence}`);
  }

  if (Array.isArray(artifacts) && artifacts.length > 0) {
    lines.push('');
    lines.push(`## Artifact Excerpts (${artifacts.length})`);
    const perArtifactBudget = Math.max(120, Math.floor((boundedMax * 0.35) / artifacts.length));
    for (const art of artifacts) {
      lines.push(summarizeArtifact(art, perArtifactBudget));
    }
  }

  let output = `${lines.join('\n')}\n`;
  if (output.length > boundedMax) {
    const suffix = `\n...[truncated to ${boundedMax} chars]\n`;
    output = `${output.slice(0, Math.max(0, boundedMax - suffix.length))}${suffix}`;
  }
  return output;
}

function parseCliArgs(argv) {
  const opts = {
    file: process.env.LIMBAD_DECISION_LOG || 'campaign-decisions.tsv',
    mode: null,
    goal: null,
    force: false,
    phase: null,
    decision: null,
    why: null,
    evidence: 'none',
    result: null,
    ts: undefined,
    maxChars: 4000,
    tail: 10,
    artifacts: [],
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--file' && argv[i + 1] !== undefined) {
      opts.file = argv[++i];
    } else if (arg === '--start') {
      opts.mode = 'start';
      if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) {
        opts.goal = argv[++i];
      }
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--append') {
      opts.mode = 'append';
    } else if (arg === '--digest') {
      opts.mode = 'digest';
    } else if (arg === '--phase' && argv[i + 1] !== undefined) {
      opts.phase = argv[++i];
    } else if (arg === '--decision' && argv[i + 1] !== undefined) {
      opts.decision = argv[++i];
    } else if (arg === '--why' && argv[i + 1] !== undefined) {
      opts.why = argv[++i];
    } else if (arg === '--evidence' && argv[i + 1] !== undefined) {
      opts.evidence = argv[++i];
    } else if (arg === '--result' && argv[i + 1] !== undefined) {
      opts.result = argv[++i];
    } else if (arg === '--ts' && argv[i + 1] !== undefined) {
      opts.ts = argv[++i];
    } else if (arg === '--max-chars' && argv[i + 1] !== undefined) {
      opts.maxChars = Number(argv[++i]);
    } else if (arg === '--tail' && argv[i + 1] !== undefined) {
      opts.tail = Number(argv[++i]);
    } else if (arg === '--artifact' && argv[i + 1] !== undefined) {
      opts.artifacts.push(argv[++i]);
    } else {
      throw new Error(`Unknown or incomplete option: ${arg}`);
    }
  }
  return opts;
}

const USAGE = `Usage:
  node decision-log.mjs [--file path.tsv] --start "<goal>" [--force]
  node decision-log.mjs [--file path.tsv] --append --phase "<p>" --decision "<d>" --why "<w>" [--evidence "<e>"] --result "<r>"
  node decision-log.mjs [--file path.tsv] --digest [--max-chars 4000] [--tail 10] [--artifact path]
`;

function main() {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }

  if (opts.help || !opts.mode) {
    process.stdout.write(USAGE);
    process.exit(opts.help ? 0 : 1);
  }

  try {
    if (opts.mode === 'start') {
      const res = startLedger(opts.file, opts.goal, { force: opts.force, ts: opts.ts });
      console.log(`Started campaign ledger: ${res.filePath}`);
    } else if (opts.mode === 'append') {
      const res = appendDecision(opts.file, {
        ts: opts.ts,
        phase: opts.phase,
        decision: opts.decision,
        why: opts.why,
        evidence: opts.evidence,
        result: opts.result,
      });
      console.log(`Appended [${res.row.result}] to ${res.filePath}`);
    } else if (opts.mode === 'digest') {
      const summary = buildDigest(opts.file, {
        maxChars: opts.maxChars,
        tail: opts.tail,
        artifacts: opts.artifacts,
      });
      process.stdout.write(summary);
    }
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
