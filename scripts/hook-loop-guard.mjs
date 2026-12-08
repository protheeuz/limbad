#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  let format = 'plain';
  let reset = false;
  let sessionOverride = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--format' && argv[i + 1]) {
      format = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--reset') {
      reset = true;
    } else if (argv[i] === '--session' && argv[i + 1]) {
      sessionOverride = argv[i + 1];
      i += 1;
    }
  }
  return { format, reset, sessionOverride };
}

function readStdin() {
  if (process.stdin.isTTY) return '';
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

export function extractEditedFilePath(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const args =
    payload.toolCall?.args ||
    payload.tool_input ||
    payload.toolInput ||
    payload.input ||
    payload.args ||
    payload;

  const direct =
    args?.Path ||
    args?.path ||
    args?.file_path ||
    args?.filePath ||
    args?.TargetFile ||
    args?.target_file ||
    args?.targetFile;
  if (typeof direct === 'string' && direct.trim()) return direct.trim();

  const patchText = args?.patch || args?.input || args?.CommandLine;
  if (typeof patchText === 'string') {
    const match = patchText.match(/\*\*\* (?:Update|Add|Delete) File:\s*([^\r\n]+)/);
    if (match) return match[1].trim();
  }
  return null;
}

export function extractSessionKey(payload, sessionOverride) {
  if (sessionOverride) return sessionOverride;
  const raw =
    payload?.conversationId ||
    payload?.conversation_id ||
    payload?.sessionId ||
    payload?.session_id ||
    payload?.cwd ||
    'default';
  return String(raw);
}

function stateFileForSession(sessionKey) {
  const dir = process.env.LIMBAD_LOOP_STATE_DIR || os.tmpdir();
  const hash = crypto.createHash('sha256').update(sessionKey).digest('hex').slice(0, 12);
  return path.join(dir, `limbad-loop-guard-${hash}.json`);
}

function emitResponse(format, message) {
  if (format === 'antigravity') {
    const out = message ? { decision: 'allow', reason: message } : { decision: 'allow' };
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (format === 'claude') {
    const out = message
      ? { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message } }
      : {};
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (format === 'cursor') {
    const out = message ? { additional_context: message } : {};
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (format === 'codex') {
    const out = message ? { systemMessage: message } : {};
    process.stdout.write(`${JSON.stringify(out)}\n`);
    return;
  }
  if (message) {
    process.stdout.write(`${message}\n`);
  }
}

function main() {
  const { format, reset, sessionOverride } = parseArgs(process.argv.slice(2));
  const rawInput = readStdin().trim();
  let payload = {};
  if (rawInput) {
    try {
      payload = JSON.parse(rawInput);
    } catch {
      emitResponse(format, null);
      return;
    }
  }

  const sessionKey = extractSessionKey(payload, sessionOverride);
  const statePath = stateFileForSession(sessionKey);

  if (reset) {
    if (fs.existsSync(statePath)) fs.unlinkSync(statePath);
    emitResponse(format, null);
    return;
  }

  const editedFile = extractEditedFilePath(payload);
  if (!editedFile) {
    emitResponse(format, null);
    return;
  }

  const normalized = path.normalize(editedFile);
  let state = { lastFile: null, consecutiveCount: 0, totals: {} };
  if (fs.existsSync(statePath)) {
    try {
      state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    } catch {
      state = { lastFile: null, consecutiveCount: 0, totals: {} };
    }
  }

  if (state.lastFile === normalized) {
    state.consecutiveCount = (state.consecutiveCount || 0) + 1;
  } else {
    state.lastFile = normalized;
    state.consecutiveCount = 1;
  }
  state.totals = state.totals || {};
  state.totals[normalized] = (state.totals[normalized] || 0) + 1;

  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));

  const threshold = Number.parseInt(process.env.LIMBAD_LOOP_THRESHOLD || '4', 10) || 4;
  if (state.consecutiveCount >= threshold) {
    const msg =
      `[limbad-loop-guard] ${state.consecutiveCount} consecutive edits on ${normalized} ` +
      `(threshold: ${threshold}). Stop patching and attack the premise in a fresh planner context.`;
    emitResponse(format, msg);
    return;
  }

  emitResponse(format, null);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
