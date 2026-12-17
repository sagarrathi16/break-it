const DEFAULT_SECRET_ENV_KEYS = [
  'GEMINI_API_KEY',
  'OPENROUTER_API_KEY',
  'GROQ_API_KEY',
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'SONAR_TOKEN',
  'TIRION_VORTEX_TOKEN',
  'NIGHTSHIFT_OPERATOR_TOKEN',
  'NIGHTSHIFT_OPERATOR_TOKEN_SHA256',
  'GH_TOKEN',
  'GITHUB_TOKEN',
  'AWS_SECRET_ACCESS_KEY'
] as const;

const SECRET_REGEXES: readonly RegExp[] = [
  /AIza[0-9A-Za-z\-_]{35}/g,
  /sk-[A-Za-z0-9\-_]{20,}/g,
  /ghp_[A-Za-z0-9]{36}/g,
  /gho_[A-Za-z0-9]{36}/g,
  /ghu_[A-Za-z0-9]{36}/g,
  /ghs_[A-Za-z0-9]{36}/g,
  /github_pat_[A-Za-z0-9_]{22,}/g,
  /gsk_[A-Za-z0-9]{20,}/g,
  /sqp_[A-Za-z0-9]{20,}/g,
  /squ_[A-Za-z0-9]{20,}/g,
  /AKIA[0-9A-Z]{16}/g,
  /(Bearer\s+)[A-Za-z0-9\-_.~+/=]{12,}/gi,
  /((?:api[_-]?key|token|secret|password|authorization)["']?\s*[:=]\s*["']?)[A-Za-z0-9\-_.~+/=]{12,}/gi
];

export interface Redactor {
  redactString(input: string): string;
  redactValue<T>(value: T): T;
}

function collectSecrets(extraSecrets: readonly string[] = []): string[] {
  const found = new Set<string>();
  for (const key of DEFAULT_SECRET_ENV_KEYS) {
    const val = process.env[key];
    if (typeof val === 'string' && val.trim().length >= 6) {
      found.add(val.trim());
    }
  }
  for (const val of extraSecrets) {
    if (val.trim().length >= 6) {
      found.add(val.trim());
    }
  }
  // Longer secrets first so substrings do not leave trailing fragments.
  return [...found].sort((a, b) => b.length - a.length);
}

export function createRedactor(extraSecrets: readonly string[] = []): Redactor {
  const exactSecrets = collectSecrets(extraSecrets);

  const redactString = (input: string): string => {
    let out = input;
    for (const secret of exactSecrets) {
      if (out.includes(secret)) {
        out = out.split(secret).join('[REDACTED]');
      }
    }
    for (const regex of SECRET_REGEXES) {
      regex.lastIndex = 0;
      if (regex.source.startsWith('(Bearer') || regex.source.startsWith('((?:api')) {
        out = out.replace(regex, '$1[REDACTED]');
      } else {
        out = out.replace(regex, '[REDACTED]');
      }
    }
    return out;
  };

  const redactValue = <T>(value: T): T => {
    if (typeof value === 'string') {
      return redactString(value) as T;
    }
    if (Array.isArray(value)) {
      return value.map((item) => redactValue(item)) as T;
    }
    if (value !== null && typeof value === 'object') {
      const result: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        result[k] = redactValue(v);
      }
      return result as T;
    }
    return value;
  };

  return { redactString, redactValue };
}

export function formatDualTimestamp(date: Date = new Date()): { tsUtc: string; tsIst: string } {
  const tsUtc = date.toISOString();
  const istMs = date.getTime() + 330 * 60_000;
  const istIso = new Date(istMs).toISOString().replace('Z', '+05:30');
  return { tsUtc, tsIst: istIso };
}
