#!/usr/bin/env node
// Checks directory.json and the manifests kept in this repository. No dependencies, so it runs
// with any Node 18+ (locally: `node scripts/validate.mjs`). Distral checks each manifest again,
// in full, when an admin adds an extension; this catches mistakes before a pull request merges.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW_PREFIX = 'https://raw.githubusercontent.com/Distral-Docs/extensions/main/';
const PERMISSIONS = new Set(['pages:read', 'pages:propose', 'pages:write', 'events:metadata', 'events:content', 'import:files']);
const KINDS = new Set(['templates', 'ontology', 'prompts', 'mcp_tools', 'importers', 'event_handlers', 'blocks']);
const ID = /^[a-z][a-z0-9-]{0,39}(\.[a-z][a-z0-9-]{0,39}){1,3}$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const problems = [];
const problem = (where, message) => problems.push(`${where}: ${message}`);

function isHttpsUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password;
  } catch {
    return false;
  }
}

const directory = JSON.parse(fs.readFileSync(path.join(root, 'directory.json'), 'utf8'));
if (directory.api_version !== 'distral.extension-directory/v1') problem('directory.json', 'api_version must be "distral.extension-directory/v1"');
if (typeof directory.name !== 'string' || !directory.name) problem('directory.json', 'name is missing');
if (!Array.isArray(directory.extensions)) problem('directory.json', 'extensions must be a list');

const seen = new Set();
for (const [i, e] of (directory.extensions ?? []).entries()) {
  const where = `extensions[${i}]${e?.id ? ` (${e.id})` : ''}`;
  if (!e || typeof e !== 'object') {
    problem(where, 'not an object');
    continue;
  }
  if (!ID.test(e.id ?? '')) problem(where, 'id must have 2 to 4 lowercase dot-separated segments (such as publisher.name)');
  if (seen.has(e.id)) problem(where, 'this id is listed twice');
  seen.add(e.id);
  for (const field of ['name', 'description', 'version', 'manifest_url']) {
    if (typeof e[field] !== 'string' || !e[field].trim()) problem(where, `${field} is missing`);
  }
  if (typeof e.name === 'string' && e.name.length > 60) problem(where, 'name is longer than 60 characters');
  if (typeof e.description === 'string' && e.description.length > 280) problem(where, 'description is longer than 280 characters');
  if (typeof e.version === 'string' && !SEMVER.test(e.version)) problem(where, 'version must be semver, such as 1.2.0');
  if (!e.publisher || typeof e.publisher.name !== 'string' || !e.publisher.name) problem(where, 'publisher.name is missing');
  if (e.manifest_url && !isHttpsUrl(e.manifest_url)) problem(where, 'manifest_url must be an https address');
  if (e.homepage && !isHttpsUrl(e.homepage)) problem(where, 'homepage must be an https address');
  for (const p of e.permissions ?? []) if (!PERMISSIONS.has(p)) problem(where, `unknown permission "${p}"`);
  for (const k of e.kinds ?? []) if (!KINDS.has(k)) problem(where, `unknown kind "${k}"`);

  // A manifest kept in this repository must match its entry.
  if (typeof e.manifest_url === 'string' && e.manifest_url.startsWith(RAW_PREFIX)) {
    const file = path.join(root, e.manifest_url.slice(RAW_PREFIX.length));
    if (!fs.existsSync(file)) {
      problem(where, `manifest_url points to ${path.relative(root, file)}, which isn't in this repository`);
      continue;
    }
    const m = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (m.api_version !== 'distral.extension/v1') problem(where, 'the manifest\'s api_version must be "distral.extension/v1"');
    if (m.id !== e.id) problem(where, `the manifest's id is "${m.id}"`);
    if (m.version !== e.version) problem(where, `the manifest's version is "${m.version}"`);
    const asked = new Set(m.permissions ?? []);
    const listed = new Set(e.permissions ?? []);
    if (asked.size !== listed.size || [...asked].some((p) => !listed.has(p))) {
      problem(where, `permissions must match the manifest's: ${[...asked].join(', ') || 'none'}`);
    }
  }
}

if (problems.length) {
  console.error(`Found ${problems.length} problem${problems.length === 1 ? '' : 's'}:\n${problems.map((p) => `- ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`directory.json is valid: ${directory.extensions.length} extensions.`);
