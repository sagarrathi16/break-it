import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SonarGateSnapshot, VortexStatus } from '../types.js';

export interface SonarConfig {
  baseUrl: string;
  organization: string;
  projectKey: string;
  token?: string;
}

export interface SonarIssue {
  key: string;
  rule: string;
  severity: string;
  component: string;
  line: number;
  message: string;
  type: string;
  status: string;
}

export interface SonarGateCondition {
  metricKey: string;
  comparator: string;
  errorThreshold: string;
}

export function computeGateConditionsHash(conditions: readonly SonarGateCondition[]): string {
  const normalized = [...conditions]
    .map((c) => `${c.metricKey}:${c.comparator}:${c.errorThreshold}`)
    .sort((a, b) => a.localeCompare(b))
    .join('\n');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function buildAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token && token.length > 0) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export interface FetchLikeResponse {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
}

export type FetchLike = (url: string, init?: { headers?: Record<string, string> }) => Promise<FetchLikeResponse>;

export class SonarCloudClient {
  private readonly config: SonarConfig;
  private readonly fetchImpl: FetchLike;

  constructor(config: SonarConfig, fetchImpl: FetchLike = fetch as FetchLike) {
    let cleanBaseUrl = config.baseUrl;
    while (cleanBaseUrl.endsWith('/')) {
      cleanBaseUrl = cleanBaseUrl.slice(0, -1);
    }
    this.config = {
      ...config,
      baseUrl: cleanBaseUrl
    };
    this.fetchImpl = fetchImpl;
  }

  getProjectUrl(): string {
    return `${this.config.baseUrl}/dashboard?id=${encodeURIComponent(this.config.projectKey)}`;
  }

  private async getJson<T>(path: string): Promise<T> {
    const url = `${this.config.baseUrl}${path}`;
    const res = await this.fetchImpl(url, { headers: buildAuthHeaders(this.config.token) });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`SonarQube Cloud API HTTP ${res.status} for ${path}: ${body.slice(0, 200)}`);
    }
    return (await res.json()) as T;
  }

  async fetchGateConditionsHash(): Promise<string> {
    const orgParam = encodeURIComponent(this.config.organization);
    const data = await this.getJson<{
      qualityGate?: {
        name?: string;
        conditions?: Array<{ metric?: string; op?: string; error?: string }>;
      };
    }>(`/api/qualitygates/get_by_project?project=${encodeURIComponent(this.config.projectKey)}&organization=${orgParam}`);
    const gateName = data.qualityGate?.name ?? 'Sonar way';
    const details = await this.getJson<{
      conditions?: Array<{ metric?: string; op?: string; error?: string }>;
    }>(`/api/qualitygates/show?name=${encodeURIComponent(gateName)}&organization=${orgParam}`);
    const conditions: SonarGateCondition[] = (details.conditions ?? []).map((c) => ({
      metricKey: c.metric ?? '',
      comparator: c.op ?? '',
      errorThreshold: c.error ?? ''
    }));
    return computeGateConditionsHash(conditions);
  }

  async fetchGateSnapshot(headSha: string, branch?: string): Promise<SonarGateSnapshot> {
    const branchParam = branch ? `&branch=${encodeURIComponent(branch)}` : '';
    const statusData = await this.getJson<{
      projectStatus?: {
        status?: 'OK' | 'ERROR' | 'WARN' | 'NONE';
        conditions?: Array<{ metricKey?: string; comparator?: string; errorThreshold?: string; status?: string; actualValue?: string }>;
      };
    }>(`/api/qualitygates/project_status?projectKey=${encodeURIComponent(this.config.projectKey)}${branchParam}`);

    const analysesData = await this.getJson<{
      analyses?: Array<{ key?: string; date?: string; revision?: string }>;
    }>(`/api/project_analyses/search?project=${encodeURIComponent(this.config.projectKey)}&ps=10`);

    const matchingAnalysis = (analysesData.analyses ?? []).find(
      (a) => a.revision && (a.revision === headSha || a.revision.startsWith(headSha) || headSha.startsWith(a.revision))
    );

    const conditions = statusData.projectStatus?.conditions ?? [];
    const gateConditionsHash =
      conditions.length > 0
        ? computeGateConditionsHash(
            conditions.map((c) => ({
              metricKey: c.metricKey ?? '',
              comparator: c.comparator ?? '',
              errorThreshold: c.errorThreshold ?? ''
            }))
          )
        : await this.fetchGateConditionsHash();

    const coverageCond = conditions.find((c) => c.metricKey === 'new_coverage' || c.metricKey === 'coverage');
    const newIssuesCond = conditions.find((c) => c.metricKey === 'new_violations');

    const coveragePct = coverageCond?.actualValue ? Number.parseFloat(coverageCond.actualValue) : null;
    const newIssuesCount = newIssuesCond?.actualValue ? Number.parseInt(newIssuesCond.actualValue, 10) : null;

    return {
      status: statusData.projectStatus?.status ?? 'NONE',
      taskId: matchingAnalysis?.key ?? null,
      analysisDate: matchingAnalysis?.date ?? null,
      headSha: matchingAnalysis?.revision ?? headSha,
      gateConditionsHash,
      coveragePct: coveragePct !== null && Number.isFinite(coveragePct) ? coveragePct : null,
      newIssuesCount: newIssuesCount !== null && Number.isFinite(newIssuesCount) ? newIssuesCount : null,
      url: this.getProjectUrl()
    };
  }

  async fetchPullRequestGateSnapshot(prNumber: number): Promise<SonarGateSnapshot> {
    const prKey = encodeURIComponent(String(prNumber));
    const listData = await this.getJson<{
      pullRequests?: Array<{
        key?: string;
        analysisDate?: string;
        commit?: { sha?: string };
        status?: { qualityGateStatus?: 'OK' | 'ERROR' | 'WARN' | 'NONE' };
      }>;
    }>(`/api/project_pull_requests/list?project=${encodeURIComponent(this.config.projectKey)}`);

    const matchingPr = (listData.pullRequests ?? []).find((pr) => pr.key === String(prNumber));
    const gateConditionsHash = await this.fetchGateConditionsHash();
    const prUrl = `${this.config.baseUrl}/dashboard?id=${encodeURIComponent(this.config.projectKey)}&pullRequest=${prKey}`;
    if (!matchingPr) {
      return {
        status: 'NONE',
        taskId: null,
        analysisDate: null,
        headSha: '',
        gateConditionsHash,
        coveragePct: null,
        newIssuesCount: null,
        url: prUrl
      };
    }

    const statusData = await this.getJson<{
      projectStatus?: {
        status?: 'OK' | 'ERROR' | 'WARN' | 'NONE';
        conditions?: Array<{ metricKey?: string; comparator?: string; errorThreshold?: string; actualValue?: string }>;
      };
    }>(`/api/qualitygates/project_status?projectKey=${encodeURIComponent(this.config.projectKey)}&pullRequest=${prKey}`);

    const conditions = statusData.projectStatus?.conditions ?? [];
    const coverageCond = conditions.find((c) => c.metricKey === 'new_coverage' || c.metricKey === 'coverage');
    const newIssuesCond = conditions.find((c) => c.metricKey === 'new_violations');
    const coveragePct = coverageCond?.actualValue ? Number.parseFloat(coverageCond.actualValue) : null;
    const newIssuesCount = newIssuesCond?.actualValue ? Number.parseInt(newIssuesCond.actualValue, 10) : null;

    return {
      status: statusData.projectStatus?.status ?? matchingPr.status?.qualityGateStatus ?? 'NONE',
      taskId: `pr-${matchingPr.key}`,
      analysisDate: matchingPr.analysisDate ?? null,
      headSha: matchingPr.commit?.sha ?? '',
      gateConditionsHash,
      coveragePct: coveragePct !== null && Number.isFinite(coveragePct) ? coveragePct : null,
      newIssuesCount: newIssuesCount !== null && Number.isFinite(newIssuesCount) ? newIssuesCount : null,
      url: prUrl
    };
  }

  async fetchIssues(rules: readonly string[] = ['typescript:S2486', 'typescript:S108', 'typescript:S3735']): Promise<SonarIssue[]> {
    const query = [
      `componentKeys=${encodeURIComponent(this.config.projectKey)}`,
      `organization=${encodeURIComponent(this.config.organization)}`,
      `rules=${encodeURIComponent(rules.join(','))}`,
      'resolved=false',
      'ps=100'
    ].join('&');

    const data = await this.getJson<{
      issues?: Array<{
        key?: string;
        rule?: string;
        severity?: string;
        component?: string;
        line?: number;
        message?: string;
        type?: string;
        status?: string;
      }>;
    }>(`/api/issues/search?${query}`);

    return (data.issues ?? []).map((issue) => ({
      key: issue.key ?? '',
      rule: issue.rule ?? '',
      severity: issue.severity ?? 'INFO',
      component: issue.component ?? '',
      line: issue.line ?? 1,
      message: issue.message ?? '',
      type: issue.type ?? 'CODE_SMELL',
      status: issue.status ?? 'OPEN'
    }));
  }
}

export function interpretVortexStatusExitCode(exitCode: number): VortexStatus {
  if (exitCode === 0) return 'active';
  if (exitCode === 1) return 'unavailable_free_org';
  return 'error';
}

export interface TargetSonarEnvOptions {
  projectKeyOverride?: string;
  organizationOverride?: string;
  repoSlug?: string;
  repoDir?: string;
}

export function readSonarProjectKeyFromRepo(repoDir?: string): { projectKey: string; organization?: string } | null {
  if (!repoDir) return null;
  const propsPath = join(repoDir, 'sonar-project.properties');
  if (!existsSync(propsPath)) return null;
  const text = readFileSync(propsPath, 'utf8');
  const keyMatch = /^sonar\.projectKey=(.+)$/m.exec(text);
  if (!keyMatch?.[1]) return null;
  const orgMatch = /^sonar\.organization=(.+)$/m.exec(text);
  return {
    projectKey: keyMatch[1].trim(),
    organization: orgMatch?.[1]?.trim() || undefined
  };
}

export function loadSonarConfigFromEnv(): SonarConfig | null {
  const organization = process.env.SONAR_ORG?.trim();
  const projectKey = process.env.SONAR_PROJECT_KEY?.trim();
  if (!organization || !projectKey) {
    return null;
  }
  return {
    baseUrl: process.env.SONAR_HOST_URL?.trim() || 'https://sonarcloud.io',
    organization,
    projectKey,
    token: process.env.SONAR_TOKEN?.trim() || undefined
  };
}

export function loadTargetSonarConfigFromEnv(options: TargetSonarEnvOptions = {}): SonarConfig | null {
  const repoProps = readSonarProjectKeyFromRepo(options.repoDir);
  const organization =
    options.organizationOverride?.trim() ||
    process.env.TARGET_SONAR_ORG?.trim() ||
    repoProps?.organization ||
    process.env.SONAR_ORG?.trim();

  const explicitOverride = options.projectKeyOverride?.trim();
  const targetEnvKey = process.env.TARGET_SONAR_PROJECT_KEY?.trim();
  const fallbackEnvKey = process.env.SONAR_PROJECT_KEY?.trim();
  const projectKey = explicitOverride || targetEnvKey || repoProps?.projectKey || fallbackEnvKey;

  if (!organization || !projectKey) {
    return null;
  }

  // Fail closed rather than polling the wrong SonarCloud project when targeting an external repo.
  if (!explicitOverride && !repoProps && options.repoSlug && options.repoSlug !== 'local/target') {
    const slugRepo = options.repoSlug.split('/').pop()?.toLowerCase() ?? '';
    if (slugRepo.length > 0 && !projectKey.toLowerCase().includes(slugRepo)) {
      throw new Error(
        `Target repo "${options.repoSlug}" does not match SonarQube projectKey "${projectKey}". Set TARGET_SONAR_PROJECT_KEY or pass --sonar-project.`
      );
    }
  }

  return {
    baseUrl: process.env.SONAR_HOST_URL?.trim() || 'https://sonarcloud.io',
    organization,
    projectKey,
    token: process.env.SONAR_TOKEN?.trim() || undefined
  };
}
