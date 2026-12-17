export type CliCommand = 'doctor' | 'shift' | 'resume' | 'report' | 'promote' | 'self-check' | 'scan' | 'help';

export interface ParsedArgs {
  command: CliCommand;
  flags: Record<string, string | boolean>;
}

const VALID_COMMANDS = new Set<CliCommand>([
  'doctor',
  'shift',
  'resume',
  'report',
  'promote',
  'self-check',
  'scan',
  'help'
]);

const ALLOWED_FLAGS = new Set<string>([
  'repo',
  'state-dir',
  'run-id',
  'job',
  'epochs',
  'epoch-interval-ms',
  'max-tirion-calls',
  'max-per-epoch',
  'out-dir',
  'runs-dir',
  'artifacts-dir',
  'base-sha',
  'json',
  'offline-fallback',
  'targeted-repro',
  'auto-draft-pr-for-sonar',
  'dry-run',
  'pr-number',
  'repo-slug',
  'sonar-project',
  'sonar-org',
  'help'
]);

export function parseCliArgs(argv: readonly string[]): ParsedArgs {
  const first = argv[0];
  if (!first || first === '--help' || first === '-h') {
    return { command: 'help', flags: {} };
  }
  if (!VALID_COMMANDS.has(first as CliCommand)) {
    throw new Error(`Unknown command "${first}". Expected one of: ${[...VALID_COMMANDS].join(', ')}`);
  }

  const flags: Record<string, string | boolean> = {};
  for (let i = 1; i < argv.length; i += 1) {
    const token = argv[i] ?? '';
    if (!token.startsWith('--')) {
      throw new Error(`Unexpected positional argument "${token}". Use --flag value syntax.`);
    }
    const eqIndex = token.indexOf('=');
    const key = eqIndex >= 0 ? token.slice(2, eqIndex) : token.slice(2);
    if (!ALLOWED_FLAGS.has(key)) {
      throw new Error(`Unknown or disallowed flag "--${key}".`);
    }
    if (eqIndex >= 0) {
      flags[key] = token.slice(eqIndex + 1);
      continue;
    }
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      flags[key] = next;
      i += 1;
    } else {
      flags[key] = true;
    }
  }

  return { command: first as CliCommand, flags };
}

export function getStringFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const value = flags[key];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function getIntFlag(
  flags: Record<string, string | boolean>,
  key: string,
  fallback: number,
  min: number,
  max: number
): number {
  const raw = getStringFlag(flags, key);
  if (raw === undefined) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new Error(`Flag --${key} must be an integer between ${min} and ${max}, got "${raw}".`);
  }
  return parsed;
}
