#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractEditedFilePath } from './hook-loop-guard.mjs';

const TEST_FILE_PATTERNS = [
  /(^|[\\/])tests?([\\/]|$)/i,
  /(^|[\\/])__tests__([\\/]|$)/i,
  /_test\.[^\\/]+$/i,
  /\.test\.[^\\/]+$/i,
  /\.spec\.[^\\/]+$/i,
];

function parseArgs(argv) {
  let format = 'plain';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--format' && argv[i + 1]) {
      format = argv[i + 1];
      i += 1;
    }
  }
  return { format };
}

function readStdin() {
  if (process.stdin.isTTY) return '';
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

export function isTestFilePath(filePath) {
  if (!filePath || typeof filePath !== 'string') return false;
  const normalized = filePath.replace(/\\/g, '/');
  return TEST_FILE_PATTERNS.some((re) => re.test(normalized));
}

function emitAllow(format, warningMessage) {
  if (format === 'antigravity') {
    const out = warningMessage ? { decision: 'allow', reason: warningMessage } : { decision: 'allow' };
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (format === 'claude') {
    const out = warningMessage
      ? { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: warningMessage } }
      : {};
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (format === 'cursor') {
    const out = warningMessage ? { additional_context: warningMessage } : {};
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (format === 'codex') {
    const out = warningMessage ? { systemMessage: warningMessage } : {};
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (warningMessage) {
    process.stdout.write(`${warningMessage}\n`);
  }
}

function emitDeny(format, reason) {
  if (format === 'antigravity') {
    process.stdout.write(`${JSON.stringify({ decision: 'deny', reason })}\n`);
    process.exit(0);
  }
  if (format === 'cursor') {
    process.stdout.write(`${JSON.stringify({ permission: 'deny', agentMessage: reason, userMessage: reason })}\n`);
    process.stderr.write(`${reason}\n`);
    process.exit(2);
  }
  process.stderr.write(`${reason}\n`);
  process.exit(2);
}

function main() {
  const { format } = parseArgs(process.argv.slice(2));
  const raw = readStdin().trim();
  if (!raw) {
    emitAllow(format, null);
    return;
  }
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    emitAllow(format, null);
    return;
  }

  const filePath = extractEditedFilePath(payload);
  if (!filePath || !isTestFilePath(filePath)) {
    emitAllow(format, null);
    return;
  }

  const mode = (process.env.LIMBAD_TEST_GUARD_MODE || 'warn').toLowerCase();
  if (mode === 'deny') {
    const reason =
      `[limbad-test-guard] Blocked edit to test file "${filePath}" (LIMBAD_TEST_GUARD_MODE=deny). ` +
      'Existing assertions are read-only during bug fixes; escalate to the user if the spec contradicts the test.';
    emitDeny(format, reason);
    return;
  }

  const warning =
    `[limbad-test-guard] Editing test file "${filePath}". ` +
    'Do not weaken, skip, or silently rewrite existing assertions during bug fixes; escalate if the spec contradicts the test.';
  emitAllow(format, warning);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
