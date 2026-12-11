#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEBAB_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CORE_MAX_LINES = 120;
const CORE_MAX_BYTES = 8000;
const HARD_MAX_LINES = 500;
const HARD_MAX_BYTES = 24000;
const MAX_DESC_CHARS = 1024;

// Split literals so this validator does not trigger its own slug scan.
const FORBIDDEN_SLUGS = [
  'claude-' + 'opus-',
  'claude-' + 'sonnet-',
  'claude-' + 'fable-',
  'gpt-' + '5.',
  'grok-' + '4',
  'gemini-' + '4-',
];

const MANIFEST_PATHS = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.claude-plugin/marketplace.json',
  '.cursor-plugin/plugin.json',
  '.cursor-plugin/marketplace.json',
  'gemini-extension.json',
];

const PROSE_DASH_RE = /[\u2014\u2013]/;
const PROSE_ARROW_RE = /(?: -> | \u2192 )/;
const BUZZWORD_ACRONYM_RE = /\b(?:YAGNI|DRY|SOLID)\b/;
const BUZZWORD_PHRASE_RE =
  /\b(?:tracer-bullet|reasoning sandwich|hybrid test portfolio|abort valve|circuit breaker|epistemic|dual-axis|scope parity|provenance gate)\b/i;
const ABSTRACT_METAPHOR_RE = /\b(?:substrate|wedge|nexus|paradigm|ratchet|flywheel|north star|scaffolding)\b/i;
const BOLD_LABEL_COLON_RE = /^\s*(?:[-*]|\d+\.)\s+\*\*[^*]+(?:\*\*:|:\*\*)/;
const NOT_JUST_BUT_RE = /\bnot (?:just|only)\b[^.!?\n]{1,120}\bbut\b/i;
const SMART_QUOTES_RE = /[\u2018\u2019\u201C\u201D]/;
const DECORATIVE_EMOJI_RE = /\p{Extended_Pictographic}/u;
const BANNED_PATTERNS_SUFFIX = 'skills/prose/references/banned-patterns.md';

export function validateProseStyle(filePath, content) {
  const normalizedPath = filePath.replace(/\\/g, '/');
  if (
    normalizedPath === BANNED_PATTERNS_SUFFIX ||
    normalizedPath.endsWith(`/${BANNED_PATTERNS_SUFFIX}`)
  ) {
    return [];
  }

  const errors = [];
  const lines = content.split(/\r?\n/);
  let startIdx = 0;

  if (lines[0]?.trim() === '---') {
    for (let i = 1; i < lines.length; i += 1) {
      if (lines[i].trim() === '---') {
        startIdx = i + 1;
        break;
      }
    }
  }

  let activeFence = null;
  for (let i = startIdx; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const lineNo = i + 1;

    if (activeFence) {
      const closeRe = new RegExp(`^\\s*${activeFence.char}{${activeFence.len},}\\s*$`);
      if (closeRe.test(rawLine)) {
        activeFence = null;
      }
      continue;
    }

    const fenceOpen = rawLine.match(/^\s*(`{3,}|~{3,})/);
    if (fenceOpen) {
      activeFence = { char: fenceOpen[1][0], len: fenceOpen[1].length };
      continue;
    }

    const cleanedLine = rawLine.replace(/``[^`]*``/g, ' ').replace(/`[^`]*`/g, ' ');
    const isTableRow = /^\s*\|/.test(rawLine);

    if (PROSE_DASH_RE.test(cleanedLine)) {
      errors.push(`${normalizedPath}:${lineNo}: contains em or en dash`);
    }
    if (!isTableRow && PROSE_ARROW_RE.test(cleanedLine)) {
      errors.push(`${normalizedPath}:${lineNo}: contains prose arrow`);
    }

    const acronymMatch = cleanedLine.match(BUZZWORD_ACRONYM_RE);
    if (acronymMatch) {
      errors.push(`${normalizedPath}:${lineNo}: contains banned textbook buzzword "${acronymMatch[0]}"`);
    }
    const phraseMatch = cleanedLine.match(BUZZWORD_PHRASE_RE);
    if (phraseMatch) {
      errors.push(`${normalizedPath}:${lineNo}: contains banned textbook buzzword "${phraseMatch[0]}"`);
    }
    const metaphorMatch = cleanedLine.match(ABSTRACT_METAPHOR_RE);
    if (metaphorMatch) {
      errors.push(`${normalizedPath}:${lineNo}: contains banned abstract metaphor noun "${metaphorMatch[0]}"`);
    }
    if (BOLD_LABEL_COLON_RE.test(cleanedLine)) {
      errors.push(`${normalizedPath}:${lineNo}: contains bold-label-colon list item`);
    }
    if (NOT_JUST_BUT_RE.test(cleanedLine)) {
      errors.push(`${normalizedPath}:${lineNo}: contains "not just/only ... but" framing`);
    }
    if (SMART_QUOTES_RE.test(cleanedLine)) {
      errors.push(`${normalizedPath}:${lineNo}: contains curly quotes (use straight quotes)`);
    }
    if (DECORATIVE_EMOJI_RE.test(cleanedLine)) {
      errors.push(`${normalizedPath}:${lineNo}: contains decorative emoji`);
    }
  }

  return errors;
}

function parseArgs(argv) {
  const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  let root = defaultRoot;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root' && argv[i + 1]) {
      root = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { root };
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const block = match[1];
  const fields = {};
  const lines = block.split(/\r?\n/);
  let activeKey = null;
  let blockStyle = null;
  let buffer = [];

  function flush() {
    if (activeKey !== null) {
      const joined = blockStyle === '>' ? buffer.join(' ') : buffer.join('\n');
      fields[activeKey] = joined.trim();
      activeKey = null;
      blockStyle = null;
      buffer = [];
    }
  }

  for (const line of lines) {
    if (activeKey !== null && (/^\s+/.test(line) || line.trim() === '')) {
      buffer.push(line.trim());
      continue;
    }
    flush();
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawVal] = kv;
    const val = rawVal.trim();
    if (val === '|' || val === '>-' || val === '>' || val === '|-') {
      activeKey = key;
      blockStyle = val[0];
      buffer = [];
    } else {
      fields[key] = val.replace(/^(['"])([\s\S]*)\1$/, '$2');
    }
  }
  flush();
  return fields;
}

function stripFencedAndInlineCode(markdown) {
  const withoutFences = markdown.replace(/^```[\s\S]*?^```/gm, '');
  return withoutFences.replace(/`[^`\n]+`/g, '');
}

function extractRelativeLinks(markdown) {
  const cleaned = stripFencedAndInlineCode(markdown);
  const links = [];
  const re = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = re.exec(cleaned)) !== null) {
    const rawTarget = match[1].replace(/^<|>$/g, '');
    if (
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:') ||
      rawTarget.startsWith('#')
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split('#')[0].split('?')[0];
    if (cleanTarget) links.push(cleanTarget);
  }
  return links;
}

function walkFiles(dir, extensions) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      results.push(...walkFiles(full, extensions));
    } else if (!extensions || extensions.has(path.extname(entry.name))) {
      results.push(full);
    }
  }
  return results;
}

export function validateStack(root) {
  const errors = [];
  const warnings = [];
  const skillStats = [];

  if (fs.existsSync(path.join(root, 'hooks.json'))) {
    errors.push('Root hooks.json found; hooks must remain opt-in under hooks/*.hooks.json.');
  }

  const parsedManifests = new Map();
  for (const rel of MANIFEST_PATHS) {
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Missing manifest: ${rel}`);
      continue;
    }
    try {
      parsedManifests.set(rel, JSON.parse(fs.readFileSync(full, 'utf8')));
    } catch (err) {
      errors.push(`Invalid JSON in ${rel}: ${err.message}`);
    }
  }

  const rootVersion = parsedManifests.get('plugin.json')?.version;
  if (typeof rootVersion === 'string' && rootVersion.length > 0) {
    for (const rel of ['.claude-plugin/plugin.json', '.cursor-plugin/plugin.json', 'gemini-extension.json']) {
      const manifest = parsedManifests.get(rel);
      if (manifest && manifest.version !== rootVersion) {
        errors.push(
          `${rel}: version "${manifest.version ?? ''}" does not match plugin.json version "${rootVersion}"`,
        );
      }
    }
    for (const rel of ['.claude-plugin/marketplace.json', '.cursor-plugin/marketplace.json']) {
      const manifest = parsedManifests.get(rel);
      if (!manifest) continue;
      if (manifest.metadata?.version !== rootVersion) {
        errors.push(
          `${rel}: metadata.version "${manifest.metadata?.version ?? ''}" does not match plugin.json version "${rootVersion}"`,
        );
      }
      if (Array.isArray(manifest.plugins)) {
        for (const plugin of manifest.plugins) {
          if (plugin.version !== rootVersion) {
            errors.push(
              `${rel}: plugin "${plugin.name ?? 'unknown'}" version "${plugin.version ?? ''}" does not match plugin.json version "${rootVersion}"`,
            );
          }
        }
      }
    }
  }

  const hooksDir = path.join(root, 'hooks');
  if (fs.existsSync(hooksDir)) {
    for (const file of fs.readdirSync(hooksDir)) {
      if (!file.endsWith('.json')) continue;
      const full = path.join(hooksDir, file);
      try {
        JSON.parse(fs.readFileSync(full, 'utf8'));
      } catch (err) {
        errors.push(`Invalid JSON in hooks/${file}: ${err.message}`);
      }
    }
  }

  const skillRoots = [
    { dir: 'skills', isCore: true },
    { dir: 'optional-skills', isCore: false },
  ];

  for (const { dir, isCore } of skillRoots) {
    const absDir = path.join(root, dir);
    if (!fs.existsSync(absDir)) continue;
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const folder = entry.name;
      const skillFile = path.join(absDir, folder, 'SKILL.md');
      const relSkill = `${dir}/${folder}/SKILL.md`;
      if (!fs.existsSync(skillFile)) {
        errors.push(`Missing SKILL.md in ${dir}/${folder}`);
        continue;
      }
      const raw = fs.readFileSync(skillFile, 'utf8');
      const bytes = Buffer.byteLength(raw, 'utf8');
      const lines = raw.split(/\r?\n/).length;
      skillStats.push({ path: relSkill, isCore, lines, bytes });

      if (!KEBAB_RE.test(folder)) {
        errors.push(`${relSkill}: folder "${folder}" is not lowercase kebab-case`);
      }

      const fm = parseFrontmatter(raw);
      if (!fm) {
        errors.push(`${relSkill}: missing YAML frontmatter`);
      } else {
        if (fm.name !== folder) {
          errors.push(`${relSkill}: frontmatter name "${fm.name ?? ''}" does not match folder "${folder}"`);
        }
        if (!fm.description || fm.description.trim().length === 0) {
          errors.push(`${relSkill}: description is empty`);
        } else if (fm.description.length > MAX_DESC_CHARS) {
          errors.push(`${relSkill}: description exceeds ${MAX_DESC_CHARS} chars (${fm.description.length})`);
        }
      }

      if (lines >= HARD_MAX_LINES) {
        errors.push(`${relSkill}: ${lines} lines exceeds hard cap (< ${HARD_MAX_LINES})`);
      }
      if (bytes >= HARD_MAX_BYTES) {
        errors.push(`${relSkill}: ${bytes} bytes exceeds hard cap (< ${HARD_MAX_BYTES})`);
      }
      if (isCore) {
        if (lines >= CORE_MAX_LINES) {
          errors.push(`${relSkill}: core skill has ${lines} lines (must be < ${CORE_MAX_LINES})`);
        }
        if (bytes >= CORE_MAX_BYTES) {
          errors.push(`${relSkill}: core skill has ${bytes} bytes (must be < ${CORE_MAX_BYTES})`);
        }
      }
    }
  }

  const coreFolders = new Set(
    skillStats.filter((s) => s.isCore).map((s) => s.path.split('/')[1]),
  );
  for (const rel of ['.claude-plugin/marketplace.json', '.cursor-plugin/marketplace.json']) {
    const manifest = parsedManifests.get(rel);
    if (!manifest || !Array.isArray(manifest.plugins)) continue;
    for (const plugin of manifest.plugins) {
      if (!Array.isArray(plugin.skills)) continue;
      const listed = new Set();
      for (const skillEntry of plugin.skills) {
        const resolvedSkill = path.resolve(root, skillEntry, 'SKILL.md');
        if (!fs.existsSync(resolvedSkill)) {
          errors.push(`${rel}: listed skill "${skillEntry}" is missing SKILL.md`);
        }
        listed.add(path.basename(skillEntry));
      }
      for (const folder of coreFolders) {
        if (!listed.has(folder)) {
          errors.push(`${rel}: core skill "./skills/${folder}" missing from marketplace skills list`);
        }
      }
    }
  }

  const mdScanTargets = [
    ...walkFiles(path.join(root, 'skills'), new Set(['.md'])),
    ...walkFiles(path.join(root, 'optional-skills'), new Set(['.md'])),
    ...walkFiles(path.join(root, 'docs'), new Set(['.md'])),
    ...walkFiles(path.join(root, 'templates'), new Set(['.md'])),
  ];
  const readmePath = path.join(root, 'README.md');
  if (fs.existsSync(readmePath)) mdScanTargets.push(readmePath);

  for (const mdFile of mdScanTargets) {
    const raw = fs.readFileSync(mdFile, 'utf8');
    const relFile = path.relative(root, mdFile);
    for (const target of extractRelativeLinks(raw)) {
      const resolved = path.resolve(path.dirname(mdFile), target);
      if (!fs.existsSync(resolved)) {
        errors.push(`${relFile}: broken relative link "${target}"`);
      }
    }
  }

  const slugScanTargets = [
    ...mdScanTargets,
    ...walkFiles(path.join(root, 'skills'), new Set(['.yaml', '.yml', '.json'])),
    ...walkFiles(path.join(root, 'optional-skills'), new Set(['.yaml', '.yml', '.json'])),
    ...walkFiles(path.join(root, 'hooks'), new Set(['.json'])),
  ];

  for (const file of slugScanTargets) {
    const raw = fs.readFileSync(file, 'utf8').toLowerCase();
    const relFile = path.relative(root, file);
    for (const slug of FORBIDDEN_SLUGS) {
      if (raw.includes(slug)) {
        errors.push(`${relFile}: contains forbidden hardcoded vendor model slug "${slug}"`);
      }
    }
  }

  const proseScanTargets = [
    ...walkFiles(path.join(root, 'skills'), new Set(['.md'])),
    ...walkFiles(path.join(root, 'docs', 'harness'), new Set(['.md'])),
  ];
  for (const rel of [
    'optional-skills/handoff/SKILL.md',
    'optional-skills/write-a-skill/SKILL.md',
    'README.md',
  ]) {
    const full = path.join(root, rel);
    if (fs.existsSync(full)) proseScanTargets.push(full);
  }

  for (const file of proseScanTargets) {
    const raw = fs.readFileSync(file, 'utf8');
    const relFile = path.relative(root, file).replace(/\\/g, '/');
    errors.push(...validateProseStyle(relFile, raw));
  }

  return { errors, warnings, skillStats };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { root } = parseArgs(process.argv.slice(2));
  const { errors, warnings, skillStats } = validateStack(root);

  const coreCount = skillStats.filter((s) => s.isCore).length;
  const optCount = skillStats.filter((s) => !s.isCore).length;
  console.log(`Validated ${coreCount} core skills and ${optCount} optional skills under ${root}`);
  for (const s of skillStats) {
    console.log(`  - ${s.path}: ${s.lines} lines, ${s.bytes} bytes`);
  }
  for (const w of warnings) {
    console.warn(`WARN: ${w}`);
  }
  if (errors.length > 0) {
    for (const e of errors) {
      console.error(`ERROR: ${e}`);
    }
    process.exit(1);
  }
  console.log('OK: 0 errors, 0 broken links, 0 vendor model slugs, 0 prose style issues.');
}
