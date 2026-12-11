import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { sanitizeTsvCell } from '../skills/campaign/scripts/decision-log.mjs';
import { bumpSemver, normalizeVersion } from './sync-metadata.mjs';
import { validateProseStyle } from './validate-stack.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS_DIR = path.join(ROOT, 'scripts');
const DECISION_LOG_SCRIPT = path.join(ROOT, 'skills', 'campaign', 'scripts', 'decision-log.mjs');

function runNode(scriptName, args = [], { input = '', env = {} } = {}) {
  const scriptPath = path.isAbsolute(scriptName) ? scriptName : path.join(SCRIPTS_DIR, scriptName);
  return spawnSync(process.execPath, [scriptPath, ...args], {
    input,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function copyMinimalValidFixture(dest) {
  const manifests = [
    'plugin.json',
    '.claude-plugin/plugin.json',
    '.claude-plugin/marketplace.json',
    '.cursor-plugin/plugin.json',
    '.cursor-plugin/marketplace.json',
    'gemini-extension.json',
  ];
  for (const rel of manifests) {
    const out = path.join(dest, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify({ name: 'fixture' }, null, 2));
  }
  const skillDir = path.join(dest, 'skills', 'alpha');
  fs.mkdirSync(skillDir, { recursive: true });
  fs.writeFileSync(
    path.join(skillDir, 'SKILL.md'),
    '---\nname: alpha\ndescription: Run alpha workflow. Use when testing fixtures.\n---\n\n# Alpha\n\nMinimal content.\n',
  );
}

test('validate-stack passes on the limbad repository', () => {
  const res = runNode('validate-stack.mjs');
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Validated 24 core skills and 3 optional skills/);
  assert.match(res.stdout, /OK: 0 errors/);
});

test('validate-stack catches broken relative links, vendor slugs, and oversized core skills', () => {
  const tmp = makeTempDir('limbad-val-');
  try {
    copyMinimalValidFixture(tmp);
    const badSlug = 'claude-' + 'opus-' + '4';
    const longLines = Array.from({ length: 125 }, (_, i) => `line ${i}`).join('\n');
    fs.writeFileSync(
      path.join(tmp, 'skills', 'alpha', 'SKILL.md'),
      `---\nname: wrong-name\ndescription: Bad fixture.\n---\n\nSee [missing](nope.md) and ${badSlug}.\n${longLines}\n`,
    );
    const res = runNode('validate-stack.mjs', ['--root', tmp]);
    assert.equal(res.status, 1);
    assert.match(res.stderr, /does not match folder/);
    assert.match(res.stderr, /broken relative link "nope\.md"/);
    assert.match(res.stderr, /forbidden hardcoded vendor model slug/);
    assert.match(res.stderr, /core skill has .* lines/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('validate-stack catches prose-slop patterns while ignoring frontmatter, code, tables, and banned-patterns.md', () => {
  const tmp = makeTempDir('limbad-prose-');
  try {
    copyMinimalValidFixture(tmp);
    fs.writeFileSync(
      path.join(tmp, 'skills', 'alpha', 'SKILL.md'),
      [
        '---',
        'name: alpha',
        'description: Run alpha checks — frontmatter is skipped. Use when testing prose lint.',
        '---',
        '',
        '# Alpha',
        '',
        'Use an em dash — here and an en dash – here.',
        'Flow goes step one -> step two and also a → b.',
        'Apply YAGNI with a circuit breaker and dual-axis review.',
        'Build on a solid substrate and flywheel.',
        '- **Bad label**: repeats the rule.',
        '1. **Numbered label**: also caught.',
        'It is not just fast, but reliable.',
        'Use \u201Ccurly quotes\u201D and a rocket \u{1F680}.',
        '',
        '```bash',
        '# Fenced code is skipped: YAGNI -> substrate — ok, not just a, but b 🚀',
        '```',
        '',
        'Inline code `YAGNI -> substrate — ok, not just a, but b “q” 🚀` is skipped.',
        '',
        '| From | To |',
        '| :--- | :--- |',
        '| input -> output | clean |',
        '',
      ].join('\n'),
    );

    const res = runNode('validate-stack.mjs', ['--root', tmp]);
    assert.equal(res.status, 1);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:8: contains em or en dash/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:9: contains prose arrow/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:10: contains banned textbook buzzword "YAGNI"/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:10: contains banned textbook buzzword "circuit breaker"/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:11: contains banned abstract metaphor noun "substrate"/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:12: contains bold-label-colon list item/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:13: contains bold-label-colon list item/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:14: contains "not just\/only \.\.\. but" framing/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:15: contains curly quotes/);
    assert.match(res.stderr, /skills\/alpha\/SKILL\.md:15: contains decorative emoji/);
    assert.doesNotMatch(res.stderr, /SKILL\.md:3:/);
    assert.doesNotMatch(res.stderr, /SKILL\.md:18:/);
    assert.doesNotMatch(res.stderr, /SKILL\.md:21:/);
    assert.doesNotMatch(res.stderr, /SKILL\.md:25:/);

    const exempt = validateProseStyle(
      'skills/prose/references/banned-patterns.md',
      'YAGNI — circuit breaker -> substrate\n- **Label**: example\nnot just x, but y “z” 🚀\n',
    );
    assert.deepEqual(exempt, []);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('hook-loop-guard counts consecutive edits across harness shapes, nudges at threshold, and resets', () => {
  const stateDir = makeTempDir('limbad-loop-');
  const session = 'sess-loop-1';
  const env = { LIMBAD_LOOP_STATE_DIR: stateDir, LIMBAD_LOOP_THRESHOLD: '3' };
  try {
    const agyPayload = JSON.stringify({
      conversationId: session,
      toolCall: { name: 'edit_file', args: { Path: '/repo/src/app.ts' } },
    });
    const claudePayload = JSON.stringify({
      session_id: session,
      tool_input: { file_path: '/repo/src/app.ts' },
    });
    const codexPayload = JSON.stringify({
      sessionId: session,
      tool_input: { patch: '*** Begin Patch\n*** Update File: /repo/src/app.ts\n*** End Patch' },
    });

    const r1 = runNode('hook-loop-guard.mjs', ['--format', 'antigravity'], { input: agyPayload, env });
    assert.equal(r1.status, 0);
    assert.deepEqual(JSON.parse(r1.stdout), { decision: 'allow' });

    const r2 = runNode('hook-loop-guard.mjs', ['--format', 'claude'], { input: claudePayload, env });
    assert.equal(r2.status, 0);
    assert.deepEqual(JSON.parse(r2.stdout), {});

    const r3 = runNode('hook-loop-guard.mjs', ['--format', 'codex'], { input: codexPayload, env });
    assert.equal(r3.status, 0);
    const parsed3 = JSON.parse(r3.stdout);
    assert.match(parsed3.systemMessage, /3 consecutive edits/);

    const rReset = runNode('hook-loop-guard.mjs', ['--format', 'antigravity', '--reset', '--session', session], {
      env,
    });
    assert.equal(rReset.status, 0);

    const r4 = runNode('hook-loop-guard.mjs', ['--format', 'antigravity'], { input: agyPayload, env });
    assert.deepEqual(JSON.parse(r4.stdout), { decision: 'allow' });
  } finally {
    fs.rmSync(stateDir, { recursive: true, force: true });
  }
});

test('hook-test-guard warns by default and denies per harness in deny mode', () => {
  const srcPayload = JSON.stringify({
    toolCall: { name: 'edit_file', args: { Path: '/repo/src/index.ts' } },
  });
  const testPayloadAgy = JSON.stringify({
    toolCall: { name: 'edit_file', args: { Path: '/repo/src/order.test.ts' } },
  });
  const testPayloadClaude = JSON.stringify({
    tool_input: { file_path: '/repo/tests/order_test.py' },
  });

  const nonTest = runNode('hook-test-guard.mjs', ['--format', 'antigravity'], { input: srcPayload });
  assert.equal(nonTest.status, 0);
  assert.deepEqual(JSON.parse(nonTest.stdout), { decision: 'allow' });

  const warnRes = runNode('hook-test-guard.mjs', ['--format', 'antigravity'], { input: testPayloadAgy });
  assert.equal(warnRes.status, 0);
  const warnJson = JSON.parse(warnRes.stdout);
  assert.equal(warnJson.decision, 'allow');
  assert.match(warnJson.reason, /Do not weaken/);

  const denyAgy = runNode('hook-test-guard.mjs', ['--format', 'antigravity'], {
    input: testPayloadAgy,
    env: { LIMBAD_TEST_GUARD_MODE: 'deny' },
  });
  assert.equal(denyAgy.status, 0);
  const denyAgyJson = JSON.parse(denyAgy.stdout);
  assert.equal(denyAgyJson.decision, 'deny');
  assert.match(denyAgyJson.reason, /Blocked edit to test file/);

  const denyClaude = runNode('hook-test-guard.mjs', ['--format', 'claude'], {
    input: testPayloadClaude,
    env: { LIMBAD_TEST_GUARD_MODE: 'deny' },
  });
  assert.equal(denyClaude.status, 2);
  assert.match(denyClaude.stderr, /Blocked edit to test file/);
});

test('hook-telemetry logs skill and doc reads and reports 0-hit skills', () => {
  const tmp = makeTempDir('limbad-tel-');
  const logPath = path.join(tmp, 'telemetry.jsonl');
  try {
    const skillRead = JSON.stringify({
      conversationId: 's1',
      toolCall: { name: 'read_file', args: { Path: path.join(ROOT, 'skills', 'debug', 'SKILL.md') } },
    });
    const docRead = JSON.stringify({
      conversationId: 's1',
      tool_input: { file_path: '/repo/AGENTS.md' },
    });
    const ignoredRead = JSON.stringify({
      conversationId: 's1',
      tool_input: { file_path: '/repo/src/main.ts' },
    });

    const env = { LIMBAD_TELEMETRY_LOG: logPath };
    assert.equal(runNode('hook-telemetry.mjs', [], { input: skillRead, env }).status, 0);
    assert.equal(runNode('hook-telemetry.mjs', [], { input: docRead, env }).status, 0);
    assert.equal(runNode('hook-telemetry.mjs', [], { input: ignoredRead, env }).status, 0);

    const reportRes = runNode('hook-telemetry.mjs', ['--report', logPath]);
    assert.equal(reportRes.status, 0);
    assert.match(reportRes.stdout, /Total logged reads: 2/);
    assert.match(reportRes.stdout, /debug: 1/);
    assert.match(reportRes.stdout, /AGENTS\.md: 1/);
    assert.match(reportRes.stdout, /Zero-hit skills/);
    assert.match(reportRes.stdout, /- grill/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('init-repo-harness supports --dry-run, scaffolds AGENTS.md + verify skill, and protects existing files', () => {
  const tmp = makeTempDir('limbad-init-');
  try {
    const dry = runNode('init-repo-harness.mjs', ['--target', tmp, '--verify', 'web-app', '--dry-run']);
    assert.equal(dry.status, 0);
    assert.match(dry.stdout, /would-create: .*AGENTS\.md/);
    assert.equal(fs.existsSync(path.join(tmp, 'AGENTS.md')), false);

    const created = runNode('init-repo-harness.mjs', ['--target', tmp, '--verify', 'web-app']);
    assert.equal(created.status, 0);
    assert.equal(fs.existsSync(path.join(tmp, 'AGENTS.md')), true);
    const verifySkillPath = path.join(tmp, '.agents', 'skills', 'verify-web-app', 'SKILL.md');
    const featureMapPath = path.join(tmp, '.agents', 'skills', 'verify-web-app', 'features', 'example.md');
    assert.equal(fs.existsSync(verifySkillPath), true);
    assert.equal(fs.existsSync(featureMapPath), true);
    assert.match(fs.readFileSync(verifySkillPath, 'utf8'), /name: verify-web-app/);
    assert.match(fs.readFileSync(path.join(tmp, 'AGENTS.md'), 'utf8'), /Rule-to-enforcer table/);

    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# Custom\n');
    const skipped = runNode('init-repo-harness.mjs', ['--target', tmp]);
    assert.equal(skipped.status, 0);
    assert.match(skipped.stdout, /skipped: .*AGENTS\.md/);
    assert.equal(fs.readFileSync(path.join(tmp, 'AGENTS.md'), 'utf8'), '# Custom\n');

    const forced = runNode('init-repo-harness.mjs', ['--target', tmp, '--force']);
    assert.equal(forced.status, 0);
    assert.match(forced.stdout, /overwritten: .*AGENTS\.md/);
    assert.match(fs.readFileSync(path.join(tmp, 'AGENTS.md'), 'utf8'), /Repository agent guide/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('decision-log sanitizes spreadsheet formula prefixes and control characters', () => {
  assert.equal(sanitizeTsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(sanitizeTsvCell('+1+1'), "'+1+1");
  assert.equal(sanitizeTsvCell('-cmd|calc'), "'-cmd|calc");
  assert.equal(sanitizeTsvCell('@HYPERLINK("http://x")'), '\'@HYPERLINK("http://x")');
  assert.equal(sanitizeTsvCell('\t=2+2'), "'=2+2");
  assert.equal(sanitizeTsvCell('\r\nlead'), "'lead");
  assert.equal(sanitizeTsvCell('\nlead'), "'lead");
  assert.equal(sanitizeTsvCell('a\tb\nc\rd'), 'a b c d');
  assert.equal(sanitizeTsvCell('plain text'), 'plain text');
  assert.equal(sanitizeTsvCell(''), '');
});

test('decision-log CLI supports --start, --append with escaping, and bounded --digest', () => {
  const tmp = makeTempDir('limbad-campaign-');
  const ledgerPath = path.join(tmp, 'campaign.tsv');
  const artifactPath = path.join(tmp, 'test-run.log');
  try {
    const startRes = runNode(DECISION_LOG_SCRIPT, [
      '--file',
      ledgerPath,
      '--start',
      'Reduce parser memory under 64MB',
    ]);
    assert.equal(startRes.status, 0, startRes.stderr);

    const dupStart = runNode(DECISION_LOG_SCRIPT, ['--file', ledgerPath, '--start', 'Other goal']);
    assert.equal(dupStart.status, 1);
    assert.match(dupStart.stderr, /Ledger already exists/);

    const formulaAppend = runNode(DECISION_LOG_SCRIPT, [
      '--file',
      ledgerPath,
      '--append',
      '--phase',
      'slice-1',
      '--decision',
      '=CMD("calc")',
      '--why',
      '+risky\twith\nbreaks',
      '--evidence',
      '@SUM(1,2)',
      '--result',
      'VERIFIED',
    ]);
    assert.equal(formulaAppend.status, 0, formulaAppend.stderr);

    const rawLines = fs.readFileSync(ledgerPath, 'utf8').trimEnd().split('\n');
    assert.equal(rawLines.length, 3);
    assert.equal(rawLines[0], 'ts\tphase\tdecision\twhy\tevidence\tresult');
    const cols = rawLines[2].split('\t');
    assert.equal(cols.length, 6);
    assert.equal(cols[2], '\'=CMD("calc")');
    assert.equal(cols[3], "'+risky with breaks");
    assert.equal(cols[4], "'@SUM(1,2)");
    assert.equal(cols[5], 'VERIFIED');

    for (let i = 1; i <= 3; i += 1) {
      const rev = runNode(DECISION_LOG_SCRIPT, [
        '--file',
        ledgerPath,
        '--append',
        '--phase',
        'slice-2',
        '--decision',
        `-attempt-${i}`,
        '--why',
        `Try variant ${i}`,
        '--evidence',
        `run-${i}.log`,
        '--result',
        'REVERTED',
      ]);
      assert.equal(rev.status, 0, rev.stderr);
    }

    for (let i = 0; i < 20; i += 1) {
      const bulk = runNode(DECISION_LOG_SCRIPT, [
        '--file',
        ledgerPath,
        '--append',
        '--phase',
        `slice-${i + 3}`,
        '--decision',
        `Verified streaming step ${i} `.repeat(4).trim(),
        '--why',
        'Check incremental progress under memory cap',
        '--evidence',
        `logs/step-${i}.txt`,
        '--result',
        'VERIFIED',
      ]);
      assert.equal(bulk.status, 0, bulk.stderr);
    }

    fs.writeFileSync(artifactPath, Array.from({ length: 200 }, (_, i) => `log line ${i}: payload data`).join('\n'));

    const digestRes = runNode(DECISION_LOG_SCRIPT, [
      '--file',
      ledgerPath,
      '--digest',
      '--max-chars',
      '1500',
      '--tail',
      '5',
      '--artifact',
      artifactPath,
    ]);
    assert.equal(digestRes.status, 0, digestRes.stderr);
    assert.ok(digestRes.stdout.length <= 1500, `Expected <= 1500 chars, got ${digestRes.stdout.length}`);
    assert.match(digestRes.stdout, /Reduce parser memory under 64MB/);
    assert.match(digestRes.stdout, /Total entries\*\*: 25/);
    assert.match(digestRes.stdout, /Revert streak\*\*: current=0, max=3/);
    assert.match(digestRes.stdout, /Failed, Reverted & Blocked/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('sync-metadata passes --check and --print-version on the limbad repository', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));

  const checkRes = runNode('sync-metadata.mjs', ['--check']);
  assert.equal(checkRes.status, 0, checkRes.stderr || checkRes.stdout);
  assert.match(checkRes.stdout, /OK: all manifests and badges in sync/);

  const verRes = runNode('sync-metadata.mjs', ['--print-version']);
  assert.equal(verRes.status, 0, verRes.stderr);
  assert.equal(verRes.stdout.trim(), pkg.version);
});

test('sync-metadata detects drift, syncs manifests and badges, supports --bump, and rejects bad inputs', () => {
  assert.equal(normalizeVersion('v1.2.3-rc.1'), '1.2.3-rc.1');
  assert.equal(bumpSemver('0.2.0', 'patch'), '0.2.1');
  assert.equal(bumpSemver('0.2.9', 'minor'), '0.3.0');
  assert.equal(bumpSemver('0.2.9-beta.1', 'major'), '1.0.0');

  const tmp = makeTempDir('limbad-sync-');
  try {
    const writeJson = (rel, obj) => {
      const full = path.join(tmp, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, `${JSON.stringify(obj, null, 2)}\n`);
    };

    writeJson('plugin.json', { name: 'fixture', version: '0.2.0' });
    writeJson('.claude-plugin/plugin.json', { name: 'fixture', version: '0.1.0' });
    writeJson('.cursor-plugin/plugin.json', { name: 'fixture', version: '0.2.0' });
    writeJson('gemini-extension.json', { name: 'fixture', version: '0.1.5' });
    writeJson('.claude-plugin/marketplace.json', {
      name: 'fixture',
      metadata: { version: '0.1.0' },
      plugins: [{ name: 'fixture', version: '0.1.0', skills: ['./skills/stale'] }],
    });
    writeJson('.cursor-plugin/marketplace.json', {
      name: 'fixture',
      metadata: { version: '0.2.0' },
      plugins: [{ name: 'fixture', version: '0.2.0', skills: [] }],
    });

    for (const skill of ['beta', 'alpha']) {
      const dir = path.join(tmp, 'skills', skill);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, 'SKILL.md'),
        `---\nname: ${skill}\ndescription: Run ${skill}.\n---\n\n# ${skill}\n`,
      );
    }
    const optDir = path.join(tmp, 'optional-skills', 'extra');
    fs.mkdirSync(optDir, { recursive: true });
    fs.writeFileSync(
      path.join(optDir, 'SKILL.md'),
      '---\nname: extra\ndescription: Run extra.\n---\n\n# extra\n',
    );

    const dynamicVersionBadge =
      'https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fprotheeuz%2Flimbad%2Fmain%2Fplugin.json&query=%24.version&prefix=v&label=Version&color=blue';
    fs.writeFileSync(
      path.join(tmp, 'README.md'),
      [
        `<img src="${dynamicVersionBadge}" alt="Version" />`,
        '<img src="https://img.shields.io/badge/Skills-99_core_%2B_0_optional-brightgreen" alt="Skills" />',
        '',
      ].join('\n'),
    );

    const driftVal = runNode('validate-stack.mjs', ['--root', tmp]);
    assert.equal(driftVal.status, 1);
    assert.match(driftVal.stderr, /\.claude-plugin\/plugin\.json: version "0\.1\.0" does not match plugin\.json version "0\.2\.0"/);

    const driftCheck = runNode('sync-metadata.mjs', ['--root', tmp, '--check']);
    assert.equal(driftCheck.status, 1);
    assert.match(driftCheck.stderr, /out of sync: \.claude-plugin\/plugin\.json/);
    assert.match(driftCheck.stderr, /out of sync: gemini-extension\.json/);
    assert.match(driftCheck.stderr, /out of sync: README\.md/);

    const writeRes = runNode('sync-metadata.mjs', ['--root', tmp, '--version', 'v0.3.0-rc.1', '--write']);
    assert.equal(writeRes.status, 0, writeRes.stderr);

    const cleanCheck = runNode('sync-metadata.mjs', ['--root', tmp, '--check']);
    assert.equal(cleanCheck.status, 0, cleanCheck.stderr);

    const claudeMarket = JSON.parse(
      fs.readFileSync(path.join(tmp, '.claude-plugin/marketplace.json'), 'utf8'),
    );
    assert.equal(claudeMarket.metadata.version, '0.3.0-rc.1');
    assert.equal(claudeMarket.plugins[0].version, '0.3.0-rc.1');
    assert.deepEqual(claudeMarket.plugins[0].skills, ['./skills/alpha', './skills/beta']);

    const readmeAfter = fs.readFileSync(path.join(tmp, 'README.md'), 'utf8');
    assert.ok(readmeAfter.includes(dynamicVersionBadge), 'Dynamic JSON version badge must remain untouched');
    assert.ok(
      readmeAfter.includes('https://img.shields.io/badge/Skills-2_core_%2B_1_optional-brightgreen'),
      `Unexpected README content:\n${readmeAfter}`,
    );

    const cleanVal = runNode('validate-stack.mjs', ['--root', tmp]);
    assert.equal(cleanVal.status, 0, cleanVal.stderr);

    const bumpRes = runNode('sync-metadata.mjs', ['--root', tmp, '--bump', 'minor', '--write']);
    assert.equal(bumpRes.status, 0, bumpRes.stderr);
    const bumpedPkg = JSON.parse(fs.readFileSync(path.join(tmp, 'plugin.json'), 'utf8'));
    assert.equal(bumpedPkg.version, '0.4.0');

    const badVer = runNode('sync-metadata.mjs', ['--root', tmp, '--version', 'not-a-semver', '--check']);
    assert.equal(badVer.status, 1);
    assert.match(badVer.stderr, /Invalid semver version/);

    const badCombo = runNode('sync-metadata.mjs', ['--root', tmp, '--version', '1.0.0', '--bump', 'patch', '--write']);
    assert.equal(badCombo.status, 1);
    assert.match(badCombo.stderr, /Cannot combine --version and --bump/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('pr-train verifies patch-id equivalence across clean rebase and detects trunk overlap', () => {
  const tmp = makeTempDir('limbad-prtrain-');
  const git = (args) => {
    const res = spawnSync('git', args, { cwd: tmp, encoding: 'utf8' });
    assert.equal(res.status, 0, `git ${args.join(' ')} failed: ${res.stderr || res.stdout}`);
    return res.stdout.trim();
  };

  try {
    git(['init', '-b', 'main']);
    git(['config', 'user.name', 'Test']);
    git(['config', 'user.email', 'test@example.com']);

    fs.writeFileSync(path.join(tmp, 'app.txt'), 'line 1\n');
    fs.writeFileSync(path.join(tmp, 'other.txt'), 'other 1\n');
    git(['add', '.']);
    git(['commit', '-m', 'init']);
    const baseSha1 = git(['rev-parse', 'HEAD']);

    git(['checkout', '-b', 'feat-a']);
    fs.writeFileSync(path.join(tmp, 'app.txt'), 'line 1\nfeature a\n');
    git(['add', 'app.txt']);
    git(['commit', '-m', 'feat a']);
    const verdictHead = git(['rev-parse', 'HEAD']);

    const upToDate = runNode('pr-train.mjs', ['trunk-check', '--cwd', tmp, '--base', 'main', '--head', 'feat-a']);
    assert.equal(upToDate.status, 0, upToDate.stderr);
    assert.match(upToDate.stdout, /UP_TO_DATE/);

    git(['checkout', 'main']);
    fs.writeFileSync(path.join(tmp, 'other.txt'), 'other 1\ntrunk disjoint change\n');
    git(['add', 'other.txt']);
    git(['commit', '-m', 'trunk disjoint']);
    const baseSha2 = git(['rev-parse', 'HEAD']);

    const disjoint = runNode('pr-train.mjs', ['trunk-check', '--cwd', tmp, '--base', 'main', '--head', 'feat-a']);
    assert.equal(disjoint.status, 0, disjoint.stderr);
    assert.match(disjoint.stdout, /TRUNK_MOVED_DISJOINT/);

    git(['checkout', 'feat-a']);
    git(['rebase', 'main']);
    const rebasedHead = git(['rev-parse', 'HEAD']);
    assert.notEqual(rebasedHead, verdictHead);

    const samePatch = runNode('pr-train.mjs', [
      'patch-id',
      '--cwd',
      tmp,
      '--verdict-base',
      baseSha1,
      '--verdict-head',
      verdictHead,
      '--base',
      baseSha2,
      '--head',
      rebasedHead,
    ]);
    assert.equal(samePatch.status, 0, samePatch.stderr || samePatch.stdout);
    assert.match(samePatch.stdout, /^MATCH:/);

    fs.writeFileSync(path.join(tmp, 'app.txt'), 'line 1\nfeature a modified\n');
    git(['add', 'app.txt']);
    git(['commit', '-m', 'modify feature a']);
    const alteredHead = git(['rev-parse', 'HEAD']);

    const changedPatch = runNode('pr-train.mjs', [
      'patch-id',
      '--cwd',
      tmp,
      '--verdict-base',
      baseSha1,
      '--verdict-head',
      verdictHead,
      '--base',
      baseSha2,
      '--head',
      alteredHead,
    ]);
    assert.equal(changedPatch.status, 2);
    assert.match(changedPatch.stdout, /^CHANGED:/);

    git(['checkout', 'main']);
    fs.writeFileSync(path.join(tmp, 'package.json'), '{"name":"demo"}\n');
    git(['add', 'package.json']);
    git(['commit', '-m', 'touch package.json on trunk']);

    const needsRebase = runNode('pr-train.mjs', [
      'trunk-check',
      '--cwd',
      tmp,
      '--base',
      'main',
      '--head',
      'feat-a',
      '--json',
    ]);
    assert.equal(needsRebase.status, 2);
    const parsed = JSON.parse(needsRebase.stdout);
    assert.equal(parsed.status, 'REBASE_REQUIRED');
    assert.deepEqual(parsed.ciOrBuildTouched, ['package.json']);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('garden-scan reports prose bytes, suppressions, skipped tests, unlinked TODOs, recent fixes, and baseline regressions', () => {
  const tmp = makeTempDir('limbad-garden-');
  const git = (args) => {
    const res = spawnSync('git', args, { cwd: tmp, encoding: 'utf8' });
    assert.equal(res.status, 0, `git ${args.join(' ')} failed: ${res.stderr || res.stdout}`);
    return res.stdout.trim();
  };

  try {
    git(['init', '-b', 'main']);
    git(['config', 'user.name', 'Test']);
    git(['config', 'user.email', 'test@example.com']);

    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'tests'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# Guide\n\nKeep rules short.\n');
    fs.writeFileSync(
      path.join(tmp, 'src', 'app.ts'),
      [
        '/' + '/ @ts-' + 'ignore legacy shim',
        '/' + '/ TO' + 'DO: remove fallback later',
        '/' + '/ TO' + 'DO(#42): linked issue stays allowed',
        'export const x = 1;',
        '',
      ].join('\n'),
    );
    fs.writeFileSync(
      path.join(tmp, 'src', 'model.g.dart'),
      '/' + '/ ig' + 'nore_for_file: type=lint\nclass Generated {}\n',
    );
    fs.writeFileSync(
      path.join(tmp, 'src', 'banner.ts'),
      '/* @generated */\n' + '/' + '/ @ts-' + 'ignore\nexport const g = 1;\n',
    );
    fs.writeFileSync(
      path.join(tmp, 'tests', 'app.test.ts'),
      'test.' + 'skip("broken", () => {});\n',
    );
    git(['add', '.']);
    git(['commit', '-m', 'fix(auth): prevent token race on refresh']);

    const baselinePath = path.join(tmp, 'baseline.json');
    const first = runNode('garden-scan.mjs', [
      '--target',
      tmp,
      '--json',
      '--write-baseline',
      baselinePath,
    ]);
    assert.equal(first.status, 0, first.stderr);
    const data = JSON.parse(first.stdout);
    assert.equal(data.summary.proseFiles, 1);
    assert.equal(data.summary.suppressions, 1);
    assert.equal(data.summary.skippedTests, 1);
    assert.equal(data.summary.unlinkedTodos, 1);
    assert.equal(data.summary.recentFixes, 1);

    const sameBase = runNode('garden-scan.mjs', ['--target', tmp, '--baseline', baselinePath]);
    assert.equal(sameBase.status, 0, sameBase.stderr);

    fs.writeFileSync(
      path.join(tmp, 'src', 'extra.dart'),
      '/' + '/ ig' + 'nore: avoid_print\nvoid f() {}\n',
    );
    const regressed = runNode('garden-scan.mjs', ['--target', tmp, '--baseline', baselinePath]);
    assert.equal(regressed.status, 2);
    assert.match(regressed.stderr, /REGRESSION: suppressions increased from 1 to 2 \(\+1\)/);

    const selfScan = runNode('garden-scan.mjs', ['--target', ROOT, '--since', '0', '--json']);
    assert.equal(selfScan.status, 0, selfScan.stderr);
    const selfData = JSON.parse(selfScan.stdout);
    assert.equal(selfData.summary.suppressions, 0, `Unexpected self suppressions: ${JSON.stringify(selfData.suppressions)}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
