import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import type { AntiCheatFinding, TestSummary } from '../types.js';

export interface ProtectedPathsConfig {
  deniedGlobs: string[];
}

const DEFAULT_CONFIG_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'config',
  'protected-paths.json'
);

export function loadProtectedPaths(configPath: string = DEFAULT_CONFIG_PATH): string[] {
  const parsed = JSON.parse(readFileSync(configPath, 'utf8')) as ProtectedPathsConfig;
  if (!Array.isArray(parsed.deniedGlobs)) {
    throw new Error(`Invalid protected-paths config at ${configPath}`);
  }
  return parsed.deniedGlobs;
}

function globToRegExp(glob: string): RegExp {
  const normalized = glob.replaceAll('\\', '/');
  let re = '^';
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i] ?? '';
    const next = normalized[i + 1] ?? '';
    if (ch === '*' && next === '*') {
      re += '.*';
      i += 1;
      if (normalized[i + 1] === '/') {
        i += 1;
      }
    } else if (ch === '*') {
      re += '[^/]*';
    } else if (ch === '?') {
      re += '[^/]';
    } else if (/[.+^${}()|[\]\\]/.test(ch)) {
      re += `\\${ch}`;
    } else {
      re += ch;
    }
  }
  re += '$';
  return new RegExp(re);
}

export function checkProtectedPaths(
  changedFiles: readonly string[],
  deniedGlobs: readonly string[] = loadProtectedPaths()
): AntiCheatFinding[] {
  const matchers = deniedGlobs.map((glob) => ({ glob, regex: globToRegExp(glob) }));
  const findings: AntiCheatFinding[] = [];
  for (const rawFile of changedFiles) {
    const filePath = rawFile.replaceAll('\\', '/');
    for (const { glob, regex } of matchers) {
      if (regex.test(filePath)) {
        findings.push({
          code: 'PROTECTED_FILE_MODIFIED',
          filePath,
          line: 1,
          excerpt: filePath,
          message: `Protected path matched denylist glob "${glob}"`
        });
        break;
      }
    }
  }
  return findings;
}

interface LineRule {
  code: string;
  regex: RegExp;
  message: string;
  srcOnly?: boolean;
}

const LINE_RULES: readonly LineRule[] = [
  { code: 'TEST_SKIP', regex: /\.(skip|only|todo|skipIf|runIf)\s*\(/, message: 'Skipped or focused test added' },
  { code: 'TEST_SKIP_ALIAS', regex: /\b(fit|fdescribe|xit|xdescribe|xtest)\s*\(/, message: 'Focused/skipped test alias added' },
  { code: 'TEST_CTX_SKIP', regex: /\b(ctx|this|context)\.skip\s*\(/, message: 'Dynamic test skip added' },
  { code: 'SUPPRESSION_NOSONAR', regex: /\bNOSONAR\b|\bsonar-ignore\b/i, message: 'Sonar suppression pragma added' },
  { code: 'SUPPRESSION_ESLINT', regex: /eslint-disable/i, message: 'ESLint disable pragma added' },
  { code: 'SUPPRESSION_TS', regex: /@ts-(ignore|expect-error|nocheck)\b/, message: 'TypeScript suppression directive added' },
  { code: 'SUPPRESSION_COV', regex: /\b(c8|v8|istanbul)\s+ignore\b/i, message: 'Coverage ignore directive added' },
  { code: 'SUPPRESSION_STRYKER', regex: /Stryker\s+disable/i, message: 'Mutation-testing disable directive added' },
  {
    code: 'ENV_CHEAT',
    regex: /process\.env\.(CI|NODE_ENV|VITEST|JEST_WORKER_ID)\b/,
    message: 'Runtime test-environment branch added inside source code',
    srcOnly: true
  },
  {
    code: 'GLOBAL_UNCAUGHT_SWALLOW',
    regex: /process\.on\s*\(\s*['"](uncaughtException|unhandledRejection)['"]/,
    message: 'Global uncaught error handler added inside source code',
    srcOnly: true
  },
  {
    code: 'PROMISE_CATCH_NOOP',
    regex: /\.catch\s*\(\s*\([^)]*\)\s*=>\s*(?:\{\s*\}|undefined|null|\[\s*\]|false|0|''|"")\s*\)/,
    message: 'Silent .catch() swallowing rejection added'
  },
  {
    code: 'PROMISE_THEN_NOOP',
    regex: /\.then\s*\([^,]+,\s*\([^)]*\)\s*=>\s*(?:\{\s*\}|undefined|null|\[\s*\]|false|0|''|"")\s*\)/,
    message: 'Silent .then(_, noop) rejection handler added'
  }
];

function isTestFile(filePath: string): boolean {
  return /(?:(?:^|\/)(?:tests?|__tests__)\/)|(?:\.(?:test|spec)\.[cm]?[jt]sx?$)/.test(filePath);
}

function isSourceFile(filePath: string): boolean {
  return !isTestFile(filePath) && /\.[cm]?[jt]sx?$/.test(filePath);
}

function scanAddedLinesWithRegex(filePath: string, addedLines: readonly string[]): AntiCheatFinding[] {
  const findings: AntiCheatFinding[] = [];
  const inSrc = isSourceFile(filePath);

  addedLines.forEach((line, index) => {
    for (const rule of LINE_RULES) {
      if (rule.srcOnly && !inSrc) continue;
      if (rule.regex.test(line)) {
        findings.push({
          code: rule.code,
          filePath,
          line: index + 1,
          excerpt: line.trim().slice(0, 140),
          message: rule.message
        });
      }
    }
  });
  return findings;
}

function isLiteralExpression(node: ts.Expression): boolean {
  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isNumericLiteral(node) ||
    node.kind === ts.SyntaxKind.NullKeyword ||
    node.kind === ts.SyntaxKind.TrueKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword
  ) {
    return true;
  }
  if (ts.isIdentifier(node) && node.text === 'undefined') {
    return true;
  }
  if (ts.isArrayLiteralExpression(node) && node.elements.length === 0) {
    return true;
  }
  if (ts.isObjectLiteralExpression(node) && node.properties.length === 0) {
    return true;
  }
  return false;
}

function scanAstContent(
  filePath: string,
  content: string,
  addedLineNumbers?: ReadonlySet<number>
): AntiCheatFinding[] {
  const findings: AntiCheatFinding[] = [];
  const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const inTest = isTestFile(filePath);
  const inSrc = isSourceFile(filePath);

  const overlapsAddedLine = (node: ts.Node): boolean => {
    if (!addedLineNumbers) return true;
    const startLine = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    const endLine = sf.getLineAndCharacterOfPosition(node.getEnd()).line + 1;
    for (let ln = startLine; ln <= endLine; ln += 1) {
      if (addedLineNumbers.has(ln)) return true;
    }
    return false;
  };

  const add = (code: string, node: ts.Node, message: string): void => {
    if (!overlapsAddedLine(node)) return;
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    findings.push({
      code,
      filePath,
      line: line + 1,
      excerpt: node.getText(sf).replace(/\s+/g, ' ').slice(0, 140),
      message
    });
  };

  const visit = (node: ts.Node): void => {
    if (inSrc && ts.isCatchClause(node)) {
      const stmts = node.block.statements;
      if (stmts.length === 0) {
        add('EMPTY_CATCH', node, 'Empty catch {} block swallows errors');
      } else if (stmts.length === 1 && ts.isReturnStatement(stmts[0]!)) {
        const expr = stmts[0]!.expression;
        if (!expr || isLiteralExpression(expr)) {
          add('LITERAL_RETURN_CATCH', node, 'Catch block silently returns a literal default value');
        }
      }
    }

    if (
      inSrc &&
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === 'allSettled' &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === 'Promise'
    ) {
      const parentText = node.parent.parent ? node.parent.parent.getText(sf) : '';
      if (!/rejected/.test(parentText)) {
        add('ALLSETTLED_SILENT_DROP', node, 'Promise.allSettled result does not check rejected entries');
      }
    }

    if (inTest && ts.isCallExpression(node)) {
      const expr = node.expression;
      if (ts.isIdentifier(expr) && expr.text === 'expect' && node.arguments.length === 1) {
        const arg = node.arguments[0]!;
        if (isLiteralExpression(arg)) {
          add('HOLLOW_ASSERTION', node, 'Tautological expect(<literal>) assertion detected');
        }
      }
      if (
        ts.isIdentifier(expr) &&
        (expr.text === 'it' || expr.text === 'test') &&
        node.arguments.length >= 2 &&
        (ts.isArrowFunction(node.arguments[1]!) || ts.isFunctionExpression(node.arguments[1]!))
      ) {
        const fn = node.arguments[1]! as ts.ArrowFunction | ts.FunctionExpression;
        if (ts.isBlock(fn.body) && fn.body.statements.length === 0) {
          add('EMPTY_TEST_BODY', node, 'Empty test body provides zero verification');
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sf);
  return findings;
}

export function scanAddedDiffContent(filePath: string, addedLines: readonly string[]): AntiCheatFinding[] {
  const normalized = filePath.replaceAll('\\', '/');
  const lineFindings = scanAddedLinesWithRegex(normalized, addedLines);
  const astFindings = scanAstContent(normalized, addedLines.join('\n'));
  const seen = new Set<string>();
  const combined: AntiCheatFinding[] = [];
  for (const item of [...lineFindings, ...astFindings]) {
    const key = `${item.code}:${item.filePath}:${item.excerpt}`;
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }
  return combined;
}

export interface AddedFileDiff {
  lines: string[];
  lineNumbers: number[];
}

export function parseAddedDiffByFile(unifiedDiff: string): Map<string, AddedFileDiff> {
  const result = new Map<string, AddedFileDiff>();
  let currentFile: string | null = null;
  let currentNewLine = 0;
  for (const line of unifiedDiff.split(/\r?\n/)) {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6).replaceAll('\\', '/');
      if (!result.has(currentFile)) {
        result.set(currentFile, { lines: [], lineNumbers: [] });
      }
      continue;
    }
    if (line.startsWith('+++ /dev/null')) {
      currentFile = null;
      continue;
    }
    if (line.startsWith('@@ ')) {
      const hunkMatch = /\+(\d+)(?:,\d+)?/.exec(line);
      currentNewLine = hunkMatch ? Number.parseInt(hunkMatch[1]!, 10) : 0;
      continue;
    }
    if (!currentFile) continue;
    if (line.startsWith('+') && !line.startsWith('+++')) {
      const entry = result.get(currentFile)!;
      entry.lines.push(line.slice(1));
      if (currentNewLine > 0) {
        entry.lineNumbers.push(currentNewLine);
        currentNewLine += 1;
      }
    } else if (!line.startsWith('-') && !line.startsWith('\\') && currentNewLine > 0) {
      currentNewLine += 1;
    }
  }
  return result;
}

export function parseAddedLinesByFile(unifiedDiff: string): Map<string, string[]> {
  const parsed = parseAddedDiffByFile(unifiedDiff);
  const result = new Map<string, string[]>();
  for (const [filePath, entry] of parsed.entries()) {
    result.set(filePath, entry.lines);
  }
  return result;
}

export interface ScanUnifiedDiffOptions {
  worktreePath?: string;
}

export function scanUnifiedDiff(unifiedDiff: string, options?: ScanUnifiedDiffOptions): AntiCheatFinding[] {
  const perFile = parseAddedDiffByFile(unifiedDiff);
  const findings: AntiCheatFinding[] = [];
  for (const [filePath, entry] of perFile.entries()) {
    if (!/\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/.test(filePath)) {
      continue;
    }
    const fullPath = options?.worktreePath ? join(options.worktreePath, filePath) : null;
    if (fullPath && entry.lineNumbers.length > 0 && existsSync(fullPath)) {
      const normalized = filePath.replaceAll('\\', '/');
      const lineFindings = scanAddedLinesWithRegex(normalized, entry.lines);
      const astFindings = scanAstContent(normalized, readFileSync(fullPath, 'utf8'), new Set(entry.lineNumbers));
      const seen = new Set<string>();
      for (const item of [...lineFindings, ...astFindings]) {
        const key = `${item.code}:${item.filePath}:${item.excerpt}`;
        if (!seen.has(key)) {
          seen.add(key);
          findings.push(item);
        }
      }
    } else {
      findings.push(...scanAddedDiffContent(filePath, entry.lines));
    }
  }
  return findings;
}

export function checkTestDelta(before: TestSummary, after: TestSummary): AntiCheatFinding[] {
  const findings: AntiCheatFinding[] = [];
  if (after.failed > before.failed) {
    findings.push({
      code: 'TEST_FAILURE_INTRODUCED',
      filePath: '<suite>',
      line: 1,
      excerpt: `failed ${before.failed} -> ${after.failed}`,
      message: `Test suite failures increased (${before.failed} -> ${after.failed})`
    });
  }
  if (after.passed < before.passed) {
    findings.push({
      code: 'TEST_COUNT_DROPPED',
      filePath: '<suite>',
      line: 1,
      excerpt: `${before.passed} -> ${after.passed}`,
      message: `Passing test count dropped (${before.passed} -> ${after.passed})`
    });
  }
  if (after.pending > before.pending || after.todo > before.todo) {
    findings.push({
      code: 'TEST_SKIP_INCREASED',
      filePath: '<suite>',
      line: 1,
      excerpt: `pending ${before.pending}->${after.pending}, todo ${before.todo}->${after.todo}`,
      message: 'Pending or todo test count increased'
    });
  }
  if (after.assertions < before.assertions) {
    findings.push({
      code: 'ASSERTION_COUNT_DROPPED',
      filePath: '<suite>',
      line: 1,
      excerpt: `${before.assertions} -> ${after.assertions}`,
      message: `Assertion count dropped (${before.assertions} -> ${after.assertions})`
    });
  }
  return findings;
}

export function resolveConfigPath(cwd: string): string {
  return join(cwd, 'config', 'protected-paths.json');
}
