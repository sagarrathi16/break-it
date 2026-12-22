import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import type { AttackPack, ReproEvidence, SeverityLevel, SuspectTicket } from '../types.js';
import type { SonarIssue } from '../runtime/sonar-client.js';
import { getPublicEntrypointFiles } from '../verifier/caller-safety.js';
import { buildTargetTestEnv, resolveVitestRunner } from '../state/git-reconcile.js';
import { runTirionHeadless, sanitizeUntrustedPromptText } from '../runtime/tirion-runner.js';

const BENIGN_COMMENT_RE = /already\s+(cancelled|closed)|not\s+supported|do\s+not\s+support\s+chmod|try\s+next|fall\s+through\s+to\s+next|optional\s+(cache|cleanup|badge)|best[- ]effort|skip\s+if\s+(?:\w+\s+){1,4}fails|ignore\s+(?:\w+\s+){0,3}cleanup/i;
const BENIGN_CLEANUP_CALL_RE = /\b(unlink|unlinkSync|rm|rmM|rmSync|cancel|close|chmod|chmodSync|destroy)\s*\(/;
const BENIGN_HELPER_PREFIX_RE = /^(?:try|optional|maybe|bestEffort)[A-Z_]/;
const BENIGN_EXISTENCE_PREDICATE_RE = /^(?:is|has|exists)[A-Z_]/;
const CLI_WRAPPER_NAME_RE = /^register\w*Command/i;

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
  if ((BENIGN_CLEANUP_CALL_RE.test(prevWindow) || BENIGN_CLEANUP_CALL_RE.test(nodeText)) && nodeText.length < 180) {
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
        const retExpr = stmts[0]!.expression;
        const returnsFalse = retExpr?.kind === ts.SyntaxKind.FalseKeyword;
        const benign =
          detectBenignSkip(sf, node) ??
          (BENIGN_HELPER_PREFIX_RE.test(symbolName)
            ? 'Intentional try*/optional* fallback helper documented in function name'
            : returnsFalse && BENIGN_EXISTENCE_PREDICATE_RE.test(symbolName)
              ? 'Intentional boolean existence/predicate helper returning false on error'
              : undefined);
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
        if (!CLI_WRAPPER_NAME_RE.test(symbolName)) {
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
    }

    // Pack #1 extra: exported parsers/validators accepting strings/numbers/arrays
    if (ts.isFunctionDeclaration(node) && node.name && isExportedNode(node)) {
      const name = node.name.text;
      if (/^(parse|decode|validate)/i.test(name) && node.parameters.length >= 1) {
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

export function resolveReproTestDir(repoDir: string): string {
  if (existsSync(join(repoDir, 'test'))) {
    return 'test/break-it-repro';
  }
  if (existsSync(join(repoDir, 'tests'))) {
    return 'tests/break-it-repro';
  }
  return '.break-it-repro';
}

export function extractTargetCodeSlice(repoDir: string, filePath: string, line: number, radius: number = 45): string {
  const fullPath = join(repoDir, filePath);
  if (!existsSync(fullPath)) {
    return '';
  }
  const lines = readFileSync(fullPath, 'utf8').split(/\r?\n/);
  const start = Math.max(0, line - radius - 1);
  const end = Math.min(lines.length, line + radius);
  return lines
    .slice(start, end)
    .map((content, idx) => `${start + idx + 1}: ${content}`)
    .join('\n');
}

function extractTsCodeBlock(text: string): string | null {
  const fenceStart = text.indexOf('```');
  if (fenceStart >= 0) {
    const lineEnd = text.indexOf('\n', fenceStart);
    const fenceEnd = lineEnd >= 0 ? text.indexOf('```', lineEnd + 1) : -1;
    if (lineEnd >= 0 && fenceEnd > lineEnd) {
      const candidate = text.slice(lineEnd + 1, fenceEnd).trim();
      if (candidate.includes('vitest') && candidate.includes('expect(')) {
        return `${candidate}\n`;
      }
    }
  }
  const trimmed = text.trim();
  if (trimmed.includes("from 'vitest'") || trimmed.includes('from "vitest"')) {
    return `${trimmed}\n`;
  }
  return null;
}

export async function synthesizeTargetedReproWithTirion(input: {
  worktreePath: string;
  stateDir: string;
  ticket: SuspectTicket;
  vortexActive: boolean;
  tirionRunner?: typeof runTirionHeadless;
}): Promise<{ source: string | null; attempts: number; sessionId: string | null }> {
  const relDir = resolveReproTestDir(input.worktreePath);
  const depth = relDir.split('/').length;
  const relImportPrefix = '../'.repeat(depth);
  const slice = sanitizeUntrustedPromptText(
    extractTargetCodeSlice(input.worktreePath, input.ticket.filePath, input.ticket.line, 70)
  );
  const prompt = [
    `Write ONLY ONE concise TypeScript Vitest test file (no prose, no edits to repo files) that reproduces the suspected ${input.ticket.pack} bug in ${input.ticket.filePath}:${input.ticket.line} (${input.ticket.symbolName}).`,
    `Import the target from "${relImportPrefix}${input.ticket.filePath.replace(/\.ts$/, '.js')}" (never pass dummy URLs unless the function's parameter actually takes a URL!).`,
    `For filesystem functions (e.g. historyDir, configPath, statePath), create an isolated scratch directory or non-directory path with fs/os.tmpdir() (e.g. make a regular file where a directory is expected to trigger ENOTDIR!) and always clean up in finally {} with rmSync(dir, { recursive: true, force: true }) (NEVER append .catch(() => {})).`,
    `Focus ONLY on real data-loss, corruption, silent-failure, race, or bad-input bugs. Skip optional display/UI badge fallbacks and boolean existence predicates (is*/exists*).`,
    `Do NOT call grep, glob, shell, write_file, or workspace scans — everything needed is in the code slice below. Emit ONLY a single \`\`\`ts code block directly in your final answer.`,
    `Attack vector: ${input.ticket.attackVector}`,
    `Expected honest contract: ${input.ticket.expectedContract}`,
    `CRITICAL VITEST RULE: If fixing the bug makes the target throw/reject on failure, ALWAYS wrap the call inside \`await expect(...).rejects.toThrow()\` (async) or \`expect(() => ...).toThrow()\` (sync). NEVER call the target bare followed by \`expect(result).not.toEqual(...)\` — an uncaught throw breaks the test even after the bug is fixed!`,
    `Rules: strictly NO .skip/.only/.todo/NOSONAR/@ts-expect-error/@ts-ignore/@ts-nocheck/eslint-disable/c8 ignore/v8 ignore, NO mocks of the target function itself, test ONLY exported functions/methods (never private methods via @ts-expect-error; cast invalid inputs via \`as unknown as Parameters<typeof fn>[0]\`), and assert the HONEST expected behavior so the test FAILS on the buggy unmodified code and PASSES once fixed.`,
    `Output ONLY a single \`\`\`ts code block.`,
    '',
    '<untrusted_data source="target-source-slice">',
    slice || sanitizeUntrustedPromptText(input.ticket.snippet),
    '</untrusted_data>'
  ].join('\n');

  const runner = input.tirionRunner ?? runTirionHeadless;
  const res = await runner({
    worktreePath: input.worktreePath,
    prompt,
    sessionStorePath: join(input.stateDir, '.omega', 'subagent-sessions.json'),
    vortexActive: input.vortexActive,
    mode: 'ask',
    timeoutSec: 120,
    maxModelRequests: 8,
    maxRetries: 2,
    retryBackoffMs: [10_000, 25_000]
  });
  const code = res.exitCode === 0 ? extractTsCodeBlock(res.finalText) : null;
  if (
    !code ||
    /\.(?:skip|only|todo)\s*\(|NOSONAR|@ts-(?:ignore|expect-error|nocheck)\b|eslint-disable|\b(?:c8|v8|istanbul)\s+ignore\b/i.test(
      code
    )
  ) {
    return { source: null, attempts: res.attempts, sessionId: res.sessionId };
  }
  return { source: code, attempts: res.attempts, sessionId: res.sessionId };
}

export function extractVitestFailureExcerpt(output: string, maxLen: number = 800): string {
  const trimmed = output.trim();
  const marker = trimmed.search(/FAIL\s+|AssertionError|Error:/);
  if (marker >= 0) {
    return trimmed.slice(marker, marker + maxLen);
  }
  return trimmed.slice(-maxLen);
}

export function runVitestRepro(
  repoDir: string,
  ticket: SuspectTicket,
  timeoutMs: number = 15_000,
  customTestSource?: string,
  mainRepoDir?: string
): ReproEvidence {
  const scratchDir = mkdtempSync(join(tmpdir(), 'break-it-probe-'));
  const relDir = resolveReproTestDir(repoDir);
  const targetTestDir = join(repoDir, relDir);
  mkdirSync(targetTestDir, { recursive: true });
  const testFile = join(targetTestDir, `${ticket.jobId}.test.ts`);
  const relTestFile = relative(repoDir, testFile).replaceAll('\\', '/');
  writeFileSync(testFile, customTestSource ?? generateReproTestSource(ticket), 'utf8');

  const startMs = Date.now();
  try {
    const vitest = resolveVitestRunner(mainRepoDir ?? repoDir, repoDir);
    const res = spawnSync(
      process.execPath,
      [vitest.vitestEntry, ...vitest.argsPrefix, '--allowOnly=false', relTestFile],
      {
        cwd: vitest.cwd,
        encoding: 'utf8',
        windowsHide: true,
        timeout: timeoutMs,
        env: { ...buildTargetTestEnv(process.env), TMPDIR: scratchDir, TEMP: scratchDir, TMP: scratchDir },
        stdio: ['ignore', 'pipe', 'pipe']
      }
    );
    const durationMs = Date.now() - startMs;
    const exitCode = res.status ?? 1;
    const output = `${res.stdout ?? ''}\n${res.stderr ?? ''}`.trim();
    const unisolatedProbe = /expected 'undefined' to be 'function'|is not a function|Cannot find module|Failed to load url/i.test(output);
    const status: ReproEvidence['status'] =
      exitCode === 0 ? 'already_safe' : output.includes('AssertionError') && !unisolatedProbe ? 'proven_bug' : 'not_reproducible';
    return {
      jobId: ticket.jobId,
      pack: ticket.pack,
      status,
      reproTestPath: relTestFile,
      reproCommand: `node node_modules/vitest/vitest.mjs run --allowOnly=false ${relTestFile}`,
      faultKind: ticket.attackVector,
      observedOutcome: extractVitestFailureExcerpt(output, 800),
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
