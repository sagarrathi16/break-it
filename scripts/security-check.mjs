import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const FORBIDDEN_CLI_PATTERNS = [
  /--skip-gate\b/,
  /--no-verify\b/,
  /--force-promote\b/,
  /--approved-by\b/,
  /reset-bypass\b/,
  /\/reset\b/
];

const SECRET_PATTERNS = [
  /AIza[0-9A-Za-z\-_]{35}/,
  /sk-[A-Za-z0-9\-_]{20,}/,
  /ghp_[A-Za-z0-9]{36}/,
  /github_pat_[A-Za-z0-9_]{22,}/,
  /gsk_[A-Za-z0-9]{20,}/,
  /sqp_[A-Za-z0-9]{20,}/,
  /squ_[A-Za-z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/
];

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === '.git' || entry === 'coverage') continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkFiles(full, out);
    } else if (st.isFile()) {
      out.push(full);
    }
  }
  return out;
}

const errors = [];
const srcFiles = walkFiles(join(ROOT, 'src'));
for (const file of srcFiles) {
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  const text = readFileSync(file, 'utf8');
  for (const re of FORBIDDEN_CLI_PATTERNS) {
    if (re.test(text)) {
      errors.push(`Forbidden bypass pattern ${re} found in ${rel}`);
    }
  }
  if (/adversarial-probes/.test(text)) {
    errors.push(`Rule 09 violation: adversarial-probes imported/referenced in runtime ${rel}`);
  }
  if (/@omega\//.test(text)) {
    errors.push(`Wrong package scope @omega/ in ${rel} — use @future-agi/omega-*`);
  }
}

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
for (const section of ['dependencies', 'devDependencies']) {
  for (const dep of Object.keys(pkg[section] ?? {})) {
    if (dep.startsWith('@omega/')) {
      errors.push(`Forbidden package ${dep} in package.json ${section}`);
    }
  }
}

for (const file of walkFiles(ROOT)) {
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  if (rel.startsWith('tests/') || rel === '.env.example' || rel === 'scripts/security-check.mjs' || rel.startsWith('docs/')) continue;
  const text = readFileSync(file, 'utf8');
  for (const re of SECRET_PATTERNS) {
    if (re.test(text)) {
      errors.push(`Potential secret pattern ${re} found in ${rel}`);
    }
  }
}

if (errors.length > 0) {
  for (const err of errors) console.error(`[SECURITY FAIL] ${err}`);
  process.exit(1);
}
console.log(`[SECURITY OK] Checked ${srcFiles.length} src files, package.json, and workspace secret hygiene.`);
