import { type RiskLevel, type TriageResult, sanitizeSingleLine } from './scamEngine';

export interface LocalLogEntry {
  id: string;
  timestamp: string;
  score: number;
  level: RiskLevel;
  verdict: TriageResult['verdict'];
  matchedRuleTitles: string[];
  redactedPreview: string;
  urlCount: number;
  containedSecrets: boolean;
}

const LOG_STORAGE_KEY = 'scamshield_local_log_v1';
const LOG_ENABLED_KEY = 'scamshield_log_enabled_v1';
const CHECKLIST_KEY = 'scamshield_playbook_checks_v1';
const MAX_ENTRIES = 25;

function canUseStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function readLogEnabled(): boolean {
  if (!canUseStorage()) return true;
  const raw = window.localStorage.getItem(LOG_ENABLED_KEY);
  if (raw === null) return true;
  return raw === 'true';
}

export function saveLogEnabled(enabled: boolean): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(LOG_ENABLED_KEY, enabled ? 'true' : 'false');
}

export function readLocalLog(): LocalLogEntry[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalLogEntry =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.timestamp === 'string' &&
        typeof item.score === 'number' &&
        typeof item.redactedPreview === 'string'
    );
  } catch {
    return [];
  }
}

export function createRedactedLogEntry(result: TriageResult): LocalLogEntry {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: result.analyzedAt,
    score: result.score,
    level: result.level,
    verdict: result.verdict,
    matchedRuleTitles: result.matchedRules.map((rule) => rule.title),
    redactedPreview: sanitizeSingleLine(result.redactedPreview, 120),
    urlCount: result.urlCount,
    containedSecrets: result.containedSecrets
  };
}

export function appendLocalLog(result: TriageResult): LocalLogEntry[] {
  const existing = readLocalLog();
  const next = [createRedactedLogEntry(result), ...existing].slice(0, MAX_ENTRIES);
  if (canUseStorage()) {
    window.localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function wipeLocalLog(): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(LOG_STORAGE_KEY);
}

export function readChecklistProgress(): Record<string, boolean> {
  if (!canUseStorage()) return {};
  try {
    const raw = window.localStorage.getItem(CHECKLIST_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, boolean>;
  } catch {
    return {};
  }
}

export function saveChecklistProgress(progress: Record<string, boolean>): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(progress));
}
