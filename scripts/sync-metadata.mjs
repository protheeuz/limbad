#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

const SIMPLE_MANIFESTS = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
  'gemini-extension.json',
];

const MARKETPLACE_MANIFESTS = [
  '.claude-plugin/marketplace.json',
  '.cursor-plugin/marketplace.json',
];

export function normalizeVersion(raw) {
  if (typeof raw !== 'string') {
    throw new Error('Version must be a non-empty semver string (e.g. 0.2.1).');
  }
  const cleaned = raw.trim().replace(/^[vV]/, '');
  if (!SEMVER_RE.test(cleaned)) {
    throw new Error(`Invalid semver version "${raw}". Expected MAJOR.MINOR.PATCH (optional prerelease/build).`);
  }
  return cleaned;
}

export function bumpSemver(current, kind) {
  const normalized = normalizeVersion(current);
  const match = normalized.match(SEMVER_RE);
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);

  if (kind === 'patch') return `${major}.${minor}.${patch + 1}`;
  if (kind === 'minor') return `${major}.${minor + 1}.0`;
  if (kind === 'major') return `${major + 1}.0.0`;
  throw new Error(`Invalid bump type "${kind}". Expected patch, minor, or major.`);
}

function listSkillFolders(root, dirName) {
  const absDir = path.join(root, dirName);
  if (!fs.existsSync(absDir)) return [];
  return fs
    .readdirSync(absDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(absDir, entry.name, 'SKILL.md')))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function formatJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

function buildSkillsBadgeUrl(coreCount, optionalCount) {
  if (optionalCount > 0) {
    return `https://img.shields.io/badge/Skills-${coreCount}_core_%2B_${optionalCount}_optional-brightgreen`;
  }
  return `https://img.shields.io/badge/Skills-${coreCount}_core-brightgreen`;
}

function escapeShieldsSegment(value) {
  return value.replace(/-/g, '--').replace(/_/g, '__');
}

export function syncMetadata(root, { version: explicitVersion, bump, write = false } = {}) {
  if (explicitVersion && bump) {
    throw new Error('Cannot combine --version and --bump.');
  }

  const rootManifestPath = path.join(root, 'plugin.json');
  if (!fs.existsSync(rootManifestPath)) {
    throw new Error(`Missing plugin.json under ${root}`);
  }

  const rootManifest = JSON.parse(fs.readFileSync(rootManifestPath, 'utf8'));
  const currentVersion = normalizeVersion(rootManifest.version);
  let targetVersion = currentVersion;
  if (explicitVersion) {
    targetVersion = normalizeVersion(explicitVersion);
  } else if (bump) {
    targetVersion = bumpSemver(currentVersion, bump);
  }

  const coreSkills = listSkillFolders(root, 'skills');
  const optionalSkills = listSkillFolders(root, 'optional-skills');
  const expectedSkillPaths = coreSkills.map((name) => `./skills/${name}`);

  const updates = [];

  for (const rel of SIMPLE_MANIFESTS) {
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) {
      throw new Error(`Missing manifest: ${rel}`);
    }
    const raw = fs.readFileSync(full, 'utf8');
    const data = JSON.parse(raw);
    data.version = targetVersion;
    const next = formatJson(data);
    if (raw !== next) {
      updates.push({ rel, full, content: next });
    }
  }

  for (const rel of MARKETPLACE_MANIFESTS) {
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) {
      throw new Error(`Missing manifest: ${rel}`);
    }
    const raw = fs.readFileSync(full, 'utf8');
    const data = JSON.parse(raw);
    if (!data.metadata || typeof data.metadata !== 'object') {
      data.metadata = {};
    }
    data.metadata.version = targetVersion;
    if (Array.isArray(data.plugins)) {
      for (const plugin of data.plugins) {
        plugin.version = targetVersion;
        if (Array.isArray(plugin.skills) || plugin.name === rootManifest.name) {
          plugin.skills = expectedSkillPaths;
        }
      }
    }
    const next = formatJson(data);
    if (raw !== next) {
      updates.push({ rel, full, content: next });
    }
  }

  const readmePath = path.join(root, 'README.md');
  if (fs.existsSync(readmePath)) {
    const raw = fs.readFileSync(readmePath, 'utf8');
    const skillsBadge = buildSkillsBadgeUrl(coreSkills.length, optionalSkills.length);
    let next = raw.replace(
      /https:\/\/img\.shields\.io\/badge\/Skills-[^"')\s]+/g,
      skillsBadge,
    );
    next = next.replace(
      /https:\/\/img\.shields\.io\/badge\/Version-[^"')\s]+/g,
      `https://img.shields.io/badge/Version-${escapeShieldsSegment(targetVersion)}-blue`,
    );
    if (raw !== next) {
      updates.push({ rel: 'README.md', full: readmePath, content: next });
    }
  }

  if (write) {
    for (const item of updates) {
      fs.writeFileSync(item.full, item.content, 'utf8');
    }
  }

  return {
    version: targetVersion,
    coreCount: coreSkills.length,
    optionalCount: optionalSkills.length,
    changedFiles: updates.map((u) => u.rel),
  };
}

function parseArgs(argv) {
  const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const opts = {
    root: defaultRoot,
    check: false,
    write: false,
    printVersion: false,
    version: undefined,
    bump: undefined,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root') {
      if (!argv[i + 1]) throw new Error('--root requires a directory path');
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--version') {
      if (!argv[i + 1]) throw new Error('--version requires a semver value');
      opts.version = argv[i + 1];
      i += 1;
    } else if (arg === '--bump') {
      if (!argv[i + 1]) throw new Error('--bump requires patch, minor, or major');
      opts.bump = argv[i + 1];
      i += 1;
    } else if (arg === '--check') {
      opts.check = true;
    } else if (arg === '--write') {
      opts.write = true;
    } else if (arg === '--print-version') {
      opts.printVersion = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (opts.check && opts.write) {
    throw new Error('Cannot combine --check and --write.');
  }
  if (!opts.check && !opts.write && !opts.printVersion) {
    opts.check = true;
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const result = syncMetadata(opts.root, {
      version: opts.version,
      bump: opts.bump,
      write: opts.write,
    });

    if (opts.printVersion) {
      console.log(result.version);
      process.exit(0);
    }

    if (opts.write) {
      if (result.changedFiles.length === 0) {
        console.log(
          `OK: metadata and badges already in sync (v${result.version}, ${result.coreCount} core + ${result.optionalCount} optional skills).`,
        );
      } else {
        console.log(
          `Synced v${result.version} (${result.coreCount} core + ${result.optionalCount} optional skills):`,
        );
        for (const rel of result.changedFiles) {
          console.log(`  - updated ${rel}`);
        }
      }
      process.exit(0);
    }

    if (result.changedFiles.length > 0) {
      console.error(
        `Metadata drift detected for v${result.version} (${result.coreCount} core + ${result.optionalCount} optional skills):`,
      );
      for (const rel of result.changedFiles) {
        console.error(`  - out of sync: ${rel}`);
      }
      console.error('Run: node scripts/sync-metadata.mjs --write');
      process.exit(1);
    }

    console.log(
      `OK: all manifests and badges in sync (v${result.version}, ${result.coreCount} core + ${result.optionalCount} optional skills).`,
    );
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}
