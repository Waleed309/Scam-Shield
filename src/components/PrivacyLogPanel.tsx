import { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import type { LocalLogEntry } from '../utils/localLog';

interface PrivacyLogPanelProps {
  entries: LocalLogEntry[];
  logEnabled: boolean;
  onToggleLogEnabled: (enabled: boolean) => void;
  onWipeLog: () => void;
}

function getScoreClass(score: number): string {
  if (score >= 70) return 'text-rose-700';
  if (score >= 40) return 'text-orange-700';
  if (score >= 1) return 'text-amber-700';
  return 'text-emerald-700';
}

export function PrivacyLogPanel({
  entries,
  logEnabled,
  onToggleLogEnabled,
  onWipeLog
}: PrivacyLogPanelProps) {
  const [confirmingWipe, setConfirmingWipe] = useState(false);

  const handleConfirmWipe = () => {
    onWipeLog();
    setConfirmingWipe(false);
  };

  return (
    <div className="panel-enter space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Privacy and Local Log
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              ScamShield never sends messages outside your device and never asks for, accepts, or stores OTPs, PINs, or passwords.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Redacted local only</span>
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-amber-50/50 p-4">
            <p className="text-sm font-bold text-slate-900">No raw secrets</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Codes, PINs, and passwords are replaced with [REDACTED] before creating summaries or log rows.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-amber-50/50 p-4">
            <p className="text-sm font-bold text-slate-900">Safe plain text</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              All pasted text is escaped so raw HTML or script tags never execute inside the page.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-amber-50/50 p-4">
            <p className="text-sm font-bold text-slate-900">Full user control</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Pause local logging anytime or wipe every stored entry in one click.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={logEnabled}
              onChange={(event) => onToggleLogEnabled(event.target.checked)}
              className="h-5 w-5 accent-amber-700 cursor-pointer"
            />
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Save redacted scan log in this browser
              </span>
              <span className="block text-xs text-slate-500">
                {logEnabled
                  ? 'Logging is active. Only scores, verdicts, rule names, and redacted previews are stored.'
                  : 'Logging is paused. New scans will not be saved in local storage.'}
              </span>
            </div>
          </label>

          {!confirmingWipe ? (
            <button
              type="button"
              onClick={() => {
                if (entries.length === 0) return;
                setConfirmingWipe(true);
              }}
              disabled={entries.length === 0}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Wipe Local Log</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-rose-800">
                Delete all {entries.length} entries?
              </span>
              <button
                type="button"
                onClick={handleConfirmWipe}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Yes, Wipe Now
              </button>
              <button
                type="button"
                onClick={() => setConfirmingWipe(false)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900">
            Local Scan History
          </h3>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {entries.length} saved scan{entries.length === 1 ? '' : 's'}
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-8 text-center">
            <ShieldCheck className="mx-auto h-7 w-7 text-amber-700" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-slate-900">
              Your local log is empty
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600">
              Run a scan in Triage and Precheck while logging is turned on to see a redacted history here. No secrets are ever recorded.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200" data-testid="local-log-list">
            {entries.map((entry) => (
              <article key={entry.id} className="p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {entry.verdict}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className={`font-mono text-sm font-bold tabular-nums ${getScoreClass(entry.score)}`}>
                      {entry.score}/100 ({entry.level})
                    </span>
                  </div>
                  <time className="font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap shrink-0">
                    {new Date(entry.timestamp).toLocaleString('en-US')}
                  </time>
                </div>

                <p className="mt-2 break-words font-mono text-xs leading-relaxed text-slate-700">
                  {entry.redactedPreview}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Rules:{' '}
                  {entry.matchedRuleTitles.length > 0
                    ? entry.matchedRuleTitles.join(', ')
                    : 'None'}
                  {' · '}Links: {entry.urlCount}
                  {entry.containedSecrets ? ' · Sensitive values redacted' : ''}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
