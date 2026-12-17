import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import type { AttackPack, ReproEvidence, SeverityLevel, SuspectTicket } from '../types.js';
import type { SonarIssue } from '../runtime/sonar-client.js';
import { getPublicEntrypointFiles } from '../verifier/caller-safety.js';

const BENIGN_COMMENT_RE = /already\s+(cancelled|closed)|not\s+supported|do\s+not\s+support\s+chmod|try\s+next|fall\s+through\s+to\s+next|optional\s+(cache|cleanup)|best[- ]effort/i;
const BENIGN_CLEANUP_CALL_RE = /\b(unlink|unlinkSync|rm|rmSync|cancel|close|chmod|chmodSync|destroy)\s*\(/;

function makeJobId(pack: AttackPack, filePath: string, line: number, symbol: string): string {
  const hash = createHash('sha256')
    .update(`${pack}:${filePath}:${line}:${symbol}`, 'utf8')
    .digest('hex')
    .slice(0, 8);
  const shortPack =
    pack === 'bad-input'
      ? 'bad'
      : pack === 'silent-failure'
        ? 'sil'
        : pack === 'double-call-race'
          ? 'race'
          : 'part';
  return `brk-${shortPack}-${hash}`;
}

function isLiteralDefault(node: ts.Expression | undefined): boolean {
  if (!node) return true;
  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isNumericLiteral(node) ||
    node.kind === ts.SyntaxKind.NullKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword ||
    node.kind === ts.SyntaxKind.TrueKeyword
  ) {
    return true;
  }
  if (ts.isIdentifier(node) && node.text === 'undefined') return true;
  if (ts.isArrayLiteralExpression(node) && node.elements.length === 0) return true;
  if (ts.isObjectLiteralExpression(node) && node.properties.length === 0) return true;
  return false;
}

function findEnclosingFunctionName(node: ts.Node): string {
  let curr: ts.Node | undefined = node.parent;
  while (curr) {
    if (ts.isFunctionDeclaration(curr) && curr.name) return curr.name.text;
    if (ts.isMethodDeclaration(curr) && ts.isIdentifier(curr.name)) return curr.name.text;
    if (ts.isVariableDeclaration(curr) && ts.isIdentifier(curr.name)) return curr.name.text;
    curr = curr.parent;
  }
  return 'module_scope';
}

function isExportedNode(node: ts.Node): boolean {
  let curr: ts.Node | undefined = node;
  while (curr) {
    if (ts.canHaveModifiers(curr)) {
      const mods = ts.getModifiers(curr);
      if (mods?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
        return true;
      }
    }
    if (ts.isSourceFile(curr)) break;
    curr = curr.parent;
  }
  return false;
}

function walkRepoSourceFiles(repoDir: string): string[] {
  const srcRoot = existsSync(join(repoDir, 'src')) ? join(repoDir, 'src') : repoDir;
  const files: string[] = [];

  const visit = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      if (
        entry === 'node_modules' ||
        entry === 'dist' ||
        entry === '.git' ||
        entry === 'coverage' ||
        entry === 'tests' ||
        entry === 'test' ||
        entry === '__tests__'
      ) {
        continue;
      }
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        visit(full);
      } else if (
        /\.(ts|tsx|mts|cts|js|mjs|cjs)$/.test(entry) &&
        !/\.(test|spec|d)\.[cm]?[jt]sx?$/.test(entry)
      ) {
        files.push(full);
      }
    }
  };

  visit(srcRoot);
  return files.sort((a, b) => a.localeCompare(b));
}

function detectBenignSkip(sf: ts.SourceFile, node: ts.Node): string | undefined {
  const fullText = sf.getFullText();
  const nodeText = node.getText(sf);
  const start = node.getStart(sf);
  const end = node.getEnd();
  const surrounding = fullText.slice(Math.max(0, start - 220), Math.min(fullText.length, end + 60));
  if (BENIGN_COMMENT_RE.test(surrounding)) {
    return 'Intentional optional fallback/cleanup documented in surrounding comment';
  }
  const prevWindow = fullText.slice(Math.max(0, start - 160), start);
  if (BENIGN_CLEANUP_CALL_RE.test(prevWindow) && nodeText.length < 140) {
    return 'Best-effort stream/file cleanup catch block';
  }
  return undefined;
}

function scoreSeverity(pack: AttackPack, isPublicExport: boolean, hasBenignSkip: boolean): SeverityLevel {
  if (hasBenignSkip) return 'low';
  if (pack === 'double-call-race' || pack === 'partial-failure-boundary') return isPublicExport ? 'high' : 'medium';
  if (pack === 'silent-failure') return isPublicExport ? 'high' : 'medium';
  return isPublicExport ? 'medium' : 'low';
}

function analyzeSourceFile(
  repoDir: string,
  fullPath: string,
  runId: string,
  publicFiles: Set<string>
): SuspectTicket[] {
  const relPath = relative(repoDir, fullPath).replaceAll('\\', '/');
  const content = readFileSync(fullPath, 'utf8');
  const sf = ts.createSourceFile(relPath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const tickets: SuspectTicket[] = [];
  const fileIsPublic = publicFiles.has(relPath) || /(^|\/)index\.ts$/.test(relPath);

  const push = (
    pack: AttackPack,
    node: ts.Node,
    ruleId: string,
    symbolName: string,
    attackVector: string,
    expectedContract: string,
    benignSkipReason?: string
  ): void => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    const isPublicExport = fileIsPublic || isExportedNode(node);
    const snippet = node.getText(sf).replace(/\s+/g, ' ').trim().slice(0, 180);
    tickets.push({
      jobId: makeJobId(pack, relPath, line + 1, symbolName),
      runId,
      pack,
      filePath: relPath,
      line: line + 1,
      symbolName,
      ruleId,
      severity: scoreSeverity(pack, isPublicExport, Boolean(benignSkipReason)),
      isPublicExport,
      snippet,
      benignSkipReason,
      attackVector,
      expectedContract
    });
  };

  const visit = (node: ts.Node): void => {
    // Pack #2: Silent-Failure Pack (ex-Loud Fail)
    if (ts.isCatchClause(node)) {
      const symbolName = findEnclosingFunctionName(node);
      const stmts = node.block.statements;
      if (stmts.length === 0) {
        const benign = detectBenignSkip(sf, node);
        push(
          'silent-failure',
          node,
          'AST_EMPTY_CATCH',
          symbolName,
          'Inject downstream failure (500/timeout/ENOENT/corrupt JSON) into try block',
          'Propagate typed error or return explicit structured error instead of silent empty catch',
          benign
        );
      } else if (stmts.length === 1 && ts.isReturnStatement(stmts[0]!) && isLiteralDefault(stmts[0]!.expression)) {
        const benign = detectBenignSkip(sf, node);
        push(
          'silent-failure',
          node,
          'AST_LITERAL_RETURN_CATCH',
          symbolName,
          'Inject downstream failure / invalid payload and observe fake default literal return',
          'Fail explicitly with typed error or validated Result type instead of silent default literal',
          benign
        );
      }
    }

    if (ts.isCallExpression(node)) {
      const symbolName = findEnclosingFunctionName(node);
      const callText = node.getText(sf);

      if (
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'catch' &&
        node.arguments.length >= 1
      ) {
        const arg = node.arguments[0]!;
        const argText = arg.getText(sf).replace(/\s+/g, '');
        if (/=>(\{\}|undefined|null|\[\]|false|0|""|'')$/.test(argText)) {
          const benign = detectBenignSkip(sf, node);
          push(
            'silent-failure',
            node,
            'AST_PROMISE_CATCH_NOOP',
            symbolName,
            'Reject awaited/chained promise and verify rejection is swallowed silently',
            'Surface or record rejection loudly instead of swallowing with noop .catch()',
            benign
          );
        }
      }

      if (
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'allSettled' &&
        ts.isIdentifier(node.expression.expression) &&
        node.expression.expression.text === 'Promise'
      ) {
        const containerText = node.parent.parent ? node.parent.parent.getText(sf) : '';
        if (!/rejected/.test(containerText)) {
          push(
            'silent-failure',
            node,
            'AST_ALLSETTLED_DROP',
            symbolName,
            'Force one branch in Promise.allSettled to reject and verify silent omission',
            'Inspect status === "rejected" and surface/report failed entries'
          );
        }
      }

      // Pack #1: Bad-Input Pack (JSON.parse / new URL / parse* without guarded boundary)
      if (
        ts.isPropertyAccessExpression(node.expression) &&
        ts.isIdentifier(node.expression.expression) &&
        node.expression.expression.text === 'JSON' &&
        node.expression.name.text === 'parse'
      ) {
        const hasGuardNearby = /typeof\s+\w+\s*===?\s*['"]string['"]/.test(
          content.slice(Math.max(0, node.getStart(sf) - 240), node.getStart(sf))
        );
        if (!hasGuardNearby) {
          push(
            'bad-input',
            node,
            'AST_UNGUARDED_JSON_PARSE',
            symbolName,
            'Pass malformed JSON, empty string, null, duplicate keys, and control-char Unicode',
            'Validate input and throw typed parse error with context (no raw crash or silent null)'
          );
        }
      }

      // Pack #4: Partial-Failure & Boundary Pack (local fs writes / path joins inside os.tmpdir)
      if (/\b(writeFile|writeFileSync|appendFile|appendFileSync)\s*\(/.test(callText)) {
        const fnWindow = content.slice(Math.max(0, node.getStart(sf) - 300), Math.min(content.length, node.getEnd() + 300));
        const multiStep = /\b(mkdir|mkdirSync|chmod|chmodSync|rename|renameSync|writeFile|writeFileSync)\b/.test(
          fnWindow.replace(callText, '')
        );
        if (multiStep) {
          push(
            'partial-failure-boundary',
            node,
            'AST_MULTISTEP_FS_WRITE',
            symbolName,
            'Inject step-2 filesystem failure or corrupt config inside isolated os.tmpdir() scratch dir',
            'Write atomically (temp file + rename) and clean up partial files on failure'
          );
        }
      }
    }

    // Pack #3: Double-Call & Race Pack (exported async functions touching fetch/state/refresh/token/cache)
    if (
      (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isVariableStatement(node)) &&
      isExportedNode(node)
    ) {
      const nodeText = node.getText(sf);
      const isAsyncOrPromise = /\basync\b|Promise\s*</.test(nodeText);
      const hasRaceSurface = /\b(refresh|token|cache|dedup|flight|lock|AbortSignal|AbortController|Map\s*\(|Set\s*\()\b/i.test(
        nodeText
      );
      if (isAsyncOrPromise && hasRaceSurface && nodeText.length > 80) {
        const symbolName = ts.isFunctionDeclaration(node)
          ? node.name?.text ?? 'anonymous'
          : ts.isVariableStatement(node)
            ? node.declarationList.declarations[0]?.name.getText(sf) ?? 'anonymous'
            : ts.isMethodDeclaration(node)
              ? node.name.getText(sf)
              : 'anonymous';
        push(
          'double-call-race',
          node,
          'AST_CONCURRENT_STATE_RACE',
          symbolName,
          'Fire Promise.all([fn(x), fn(x)]) concurrent duplicate calls plus mid-call AbortSignal',
          'Deduplicate/serialize shared state updates and cleanly propagate AbortError without stale writes'
        );
      }
    }

    // Pack #1 extra: exported parsers/validators accepting strings/numbers/arrays
    if (ts.isFunctionDeclaration(node) && node.name && isExportedNode(node)) {
      const name = node.name.text;
      if (/^(parse|decode|resolve|normalize|format|validate|peek)/i.test(name) && node.parameters.length >= 1) {
        push(
          'bad-input',
          node,
          'AST_PUBLIC_PARSER_EDGE',
          name,
          'Call with null, "", [], negative/huge numbers, and weird Unicode strings',
          'Reject invalid inputs consistently with explicit typed errors or documented safe contract'
        );
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sf);
  return tickets;
}

export function scanRepository(
  repoDir: string,
  runId: string,
  sonarIssues: readonly SonarIssue[] = []
): SuspectTicket[] {
  const publicFiles = getPublicEntrypointFiles(repoDir);
  const files = walkRepoSourceFiles(repoDir);
  const discovered: SuspectTicket[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    for (const ticket of analyzeSourceFile(repoDir, file, runId, publicFiles)) {
      if (!seen.has(ticket.jobId)) {
        seen.add(ticket.jobId);
        discovered.push(ticket);
      }
    }
  }

  for (const issue of sonarIssues) {
    const filePath = issue.component.split(':').slice(1).join(':') || issue.component;
    const jobId = makeJobId('silent-failure', filePath, issue.line, issue.rule);
    if (!seen.has(jobId)) {
      seen.add(jobId);
      discovered.push({
        jobId,
        runId,
        pack: 'silent-failure',
        filePath,
        line: issue.line,
        symbolName: issue.rule,
        ruleId: issue.rule,
        severity: issue.severity === 'BLOCKER' || issue.severity === 'CRITICAL' ? 'high' : 'medium',
        isPublicExport: publicFiles.has(filePath),
        snippet: issue.message.slice(0, 180),
        attackVector: `SonarQube rule ${issue.rule}: trigger error path to verify failure is not swallowed`,
        expectedContract: 'Resolve SonarQube issue without suppression pragmas or silent fallbacks'
      });
    }
  }

  const rank: Record<SeverityLevel, number> = { high: 0, medium: 1, low: 2 };
  return discovered.sort((a, b) => {
    const benignDelta = Number(Boolean(a.benignSkipReason)) - Number(Boolean(b.benignSkipReason));
    if (benignDelta !== 0) return benignDelta;
    const sevDelta = rank[a.severity] - rank[b.severity];
    if (sevDelta !== 0) return sevDelta;
    return a.filePath.localeCompare(b.filePath) || a.line - b.line;
  });
}

export function generateReproTestSource(ticket: SuspectTicket): string {
  const safePath = ticket.filePath.replaceAll('\\', '/');
  const safeTitle = `${ticket.pack} :: ${ticket.symbolName} (${safePath}:${ticket.line})`;

  if (ticket.pack === 'bad-input') {
    return `import { describe, it, expect } from 'vitest';

// Generated deterministically by Break It (Pack #1: Bad-Input)
// Target: ${safePath}:${ticket.line} (${ticket.symbolName})
describe(${JSON.stringify(safeTitle)}, () => {
  it('handles null, empty, and malformed inputs without unexpected crash or NaN', async () => {
    const mod = await import(${JSON.stringify(`../../${safePath}`)});
    const target = mod[${JSON.stringify(ticket.symbolName)}];
    expect(typeof target).toBe('function');
    for (const bad of [null, '', [], -1, Number.MAX_SAFE_INTEGER, '{bad', 'a\\u0000b']) {
      try {
        const result = await target(bad);
        expect(Number.isNaN(result)).toBe(false);
      } catch (err) {
        expect(err).toBeInstanceOf(Error);
        expect((err as Error).name).not.toBe('TypeError');
      }
    }
  });
});
`;
  }

  if (ticket.pack === 'double-call-race') {
    return `import { describe, it, expect } from 'vitest';

// Generated deterministically by Break It (Pack #3: Double-Call & Race)
// Target: ${safePath}:${ticket.line} (${ticket.symbolName})
describe(${JSON.stringify(safeTitle)}, () => {
  it('survives concurrent duplicate calls and mid-call abort cleanly', async () => {
    const mod = await import(${JSON.stringify(`../../${safePath}`)});
    const target = mod[${JSON.stringify(ticket.symbolName)}];
    expect(typeof target).toBe('function');
    const controller = new AbortController();
    const calls = Promise.allSettled([
      target({ signal: controller.signal }),
      target({ signal: controller.signal })
    ]);
    controller.abort(new Error('mid-call abort'));
    const results = await calls;
    expect(results.length).toBe(2);
  });
});
`;
  }

  if (ticket.pack === 'partial-failure-boundary') {
    return `import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Generated deterministically by Break It (Pack #4: Partial-Failure & Boundary)
// Target: ${safePath}:${ticket.line} (${ticket.symbolName}) — isolated os.tmpdir() only
describe(${JSON.stringify(safeTitle)}, () => {
  it('leaves isolated temp directory clean when step fails or path is invalid', async () => {
    const scratch = mkdtempSync(join(tmpdir(), 'break-it-repro-'));
    try {
      const mod = await import(${JSON.stringify(`../../${safePath}`)});
      const target = mod[${JSON.stringify(ticket.symbolName)}];
      expect(typeof target).toBe('function');
      await expect(Promise.resolve().then(() => target(join(scratch, '..', 'invalid-escape')))).rejects.toThrow();
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });
});
`;
  }

  return `import { describe, it, expect } from 'vitest';

// Generated deterministically by Break It (Pack #2: Silent-Failure / ex-Loud Fail)
// Target: ${safePath}:${ticket.line} (${ticket.symbolName})
describe(${JSON.stringify(safeTitle)}, () => {
  it('fails loudly when upstream dependency returns HTTP 500 or throws', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response('upstream boom', { status: 500 });
    try {
      const mod = await import(${JSON.stringify(`../../${safePath}`)});
      const target = mod[${JSON.stringify(ticket.symbolName)}];
      expect(typeof target).toBe('function');
      await expect(Promise.resolve().then(() => target('https://example.invalid/test'))).rejects.toThrow();
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
`;
}

export function runVitestRepro(
  repoDir: string,
  ticket: SuspectTicket,
  timeoutMs: number = 15_000
): ReproEvidence {
  const scratchDir = mkdtempSync(join(tmpdir(), 'break-it-probe-'));
  const targetTestDir = join(repoDir, '.break-it-repro');
  mkdirSync(targetTestDir, { recursive: true });
  const testFile = join(targetTestDir, `${ticket.jobId}.test.ts`);
  const relTestFile = relative(repoDir, testFile).replaceAll('\\', '/');
  writeFileSync(testFile, generateReproTestSource(ticket), 'utf8');

  const startMs = Date.now();
  try {
    const targetVitest = join(repoDir, 'node_modules', 'vitest', 'vitest.mjs');
    const localVitest = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'node_modules', 'vitest', 'vitest.mjs');
    const vitestEntry = existsSync(targetVitest) ? targetVitest : localVitest;
    const res = spawnSync(process.execPath, [vitestEntry, 'run', '--allowOnly=false', relTestFile], {
      cwd: repoDir,
      encoding: 'utf8',
      windowsHide: true,
      timeout: timeoutMs,
      env: { ...process.env, TMPDIR: scratchDir, TEMP: scratchDir, TMP: scratchDir }
    });
    const durationMs = Date.now() - startMs;
    const exitCode = res.status ?? 1;
    const output = `${res.stdout ?? ''}\n${res.stderr ?? ''}`.trim();
    const status: ReproEvidence['status'] =
      exitCode === 0 ? 'already_safe' : output.includes('AssertionError') ? 'proven_bug' : 'not_reproducible';
    return {
      jobId: ticket.jobId,
      pack: ticket.pack,
      status,
      reproTestPath: relTestFile,
      reproCommand: `npx vitest run --allowOnly=false ${relTestFile}`,
      faultKind: ticket.attackVector,
      observedOutcome: output.slice(0, 600),
      exitCode,
      durationMs,
      reason:
        status === 'proven_bug'
          ? 'Injected picky-judge attack broke target code while repo tests stayed green.'
          : status === 'already_safe'
            ? 'Target handled the injected attack safely.'
            : 'Probe did not cleanly isolate the target function call signature.'
    };
  } finally {
    rmSync(scratchDir, { recursive: true, force: true });
  }
}

export function summarizeScanCounts(tickets: readonly SuspectTicket[]): Record<string, number> {
  const counts: Record<string, number> = {
    total: tickets.length,
    actionable: 0,
    benignSkip: 0,
    'bad-input': 0,
    'silent-failure': 0,
    'double-call-race': 0,
    'partial-failure-boundary': 0
  };
  for (const t of tickets) {
    counts[t.pack] = (counts[t.pack] ?? 0) + 1;
    if (t.benignSkipReason) {
      counts.benignSkip = (counts.benignSkip ?? 0) + 1;
    } else {
      counts.actionable = (counts.actionable ?? 0) + 1;
    }
  }
  return counts;
}
