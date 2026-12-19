import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Link2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import {
  DEMO_MESSAGES,
  type RiskLevel,
  type TriageResult
} from '../utils/scamEngine';

interface TriagePanelProps {
  messageInput: string;
  onMessageChange: (value: string) => void;
  result: TriageResult | null;
  error: string | null;
  onAnalyze: (overrideText?: string) => void;
  onClear: () => void;
  onOpenInspector: () => void;
  onOpenPlaybooks: () => void;
}

function getLevelStyle(level: RiskLevel): {
  bannerBg: string;
  bannerBorder: string;
  scoreBg: string;
  scoreText: string;
  headingText: string;
  bodyText: string;
  badgeText: string;
} {
  if (level === 'Critical') {
    return {
      bannerBg: 'bg-rose-50',
      bannerBorder: 'border-rose-200',
      scoreBg: 'bg-rose-700',
      scoreText: 'text-white',
      headingText: 'text-rose-950',
      bodyText: 'text-rose-900',
      badgeText: 'Critical Risk'
    };
  }
  if (level === 'High') {
    return {
      bannerBg: 'bg-orange-50',
      bannerBorder: 'border-orange-200',
      scoreBg: 'bg-orange-700',
      scoreText: 'text-white',
      headingText: 'text-orange-950',
      bodyText: 'text-orange-900',
      badgeText: 'High Risk'
    };
  }
  if (level === 'Medium') {
    return {
      bannerBg: 'bg-amber-50',
      bannerBorder: 'border-amber-200',
      scoreBg: 'bg-amber-600',
      scoreText: 'text-white',
      headingText: 'text-amber-950',
      bodyText: 'text-amber-900',
      badgeText: 'Medium Risk'
    };
  }
  return {
    bannerBg: 'bg-emerald-50',
    bannerBorder: 'border-emerald-200',
    scoreBg: 'bg-emerald-700',
    scoreText: 'text-white',
    headingText: 'text-emerald-950',
    bodyText: 'text-emerald-900',
    badgeText: 'Low Risk'
  };
}

export function TriagePanel({
  messageInput,
  onMessageChange,
  result,
  error,
  onAnalyze,
  onClear,
  onOpenInspector,
  onOpenPlaybooks
}: TriagePanelProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleCopySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.incidentSummary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      const area = document.createElement('textarea');
      area.value = result.incidentSummary;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  const handleDemoClick = (text: string) => {
    onMessageChange(text);
    onAnalyze(text);
  };

  const style = result ? getLevelStyle(result.level) : null;

  return (
    <div className="panel-enter space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Triage and Precheck
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Paste a suspicious SMS, chat message, email, or link below. Never enter real OTPs, PINs, or passwords.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            {result ? 'Scan complete' : 'Status: Idle'}
          </span>
        </div>

        <div className="mt-4">
          <label
            htmlFor="scam-message-input"
            className="block text-sm font-medium text-slate-800"
          >
            Message or URL to check
          </label>
          <textarea
            id="scam-message-input"
            rows={5}
            value={messageInput}
            onChange={(event) => onMessageChange(event.target.value)}
            placeholder="Paste a message, link, or sender note here. Raw HTML is kept as plain text and never runs."
            className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {error && (
            <p
              role="alert"
              className="mt-2 flex items-center gap-2 text-sm font-medium text-rose-700"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onAnalyze()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Analyze Risk</span>
          </button>

          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-500">
            One click demos
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {DEMO_MESSAGES.map((demo) => {
              const isSafeDemo = demo.category === 'Safe Sample';
              const shortLabel =
                demo.category === 'Safe Sample'
                  ? 'Clean Sample'
                  : demo.category === 'Bank OTP Scam'
                  ? `Bank OTP (${demo.language})`
                  : `WhatsApp Takeover (${demo.language})`;
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleDemoClick(demo.text)}
                  className={`inline-flex min-h-[38px] items-center rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSafeDemo
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : demo.category === 'Bank OTP Scam'
                      ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                      : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {!result && (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900">
            Ready to scan offline
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Paste a message or pick one of the demo buttons above to see the verdict banner, risk score up to 100, matched safety rules, and a copyable incident summary.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-mono text-lg font-bold tabular-nums text-rose-700">35 pts</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Code or PIN request</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Flags OTP, verification code, PIN, CVV, or password requests.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-mono text-lg font-bold tabular-nums text-orange-700">25 pts</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Urgency or fear</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Flags urgent, suspended, blocked, within 24 hours, or final notice.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-mono text-lg font-bold tabular-nums text-teal-700">35 pts</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Risky links or files</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Flags bit.ly, tinyurl, ngrok, login, verify, or APK downloads.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-mono text-lg font-bold tabular-nums text-amber-700">30 pts</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Financial lures</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Flags guaranteed profit, double your money, crypto signals, or easy loans.
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Score bands: Low (0) · Medium (1 to 39) · High (40 to 69) · Critical (70 to 100)
          </p>
        </section>
      )}

      {result && style && (
        <div className="space-y-6" data-testid="triage-results">
          <section
            aria-label="Verdict banner"
            data-testid="verdict-banner"
            className={`rounded-2xl border p-5 sm:p-6 ${style.bannerBg} ${style.bannerBorder}`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                {result.isSafe ? (
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                ) : (
                  <ShieldAlert
                    className="mt-0.5 h-6 w-6 shrink-0 text-rose-700"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className={`text-xs font-semibold ${style.bodyText}`}>
                    Scan Verdict · {style.badgeText}
                  </p>
                  <h3 className={`mt-1 text-2xl font-bold tracking-tight ${style.headingText}`}>
                    {result.verdict}
                  </h3>
                  <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${style.bodyText}`}>
                    {result.riskSummary}
                  </p>
                </div>
              </div>

              <div
                data-testid="score-badge"
                className={`flex shrink-0 flex-col items-start rounded-xl px-4 py-3 sm:items-end ${style.scoreBg} ${style.scoreText}`}
              >
                <span className="text-xs font-medium opacity-90">Risk Score</span>
                <span className="font-mono text-3xl font-bold leading-none tabular-nums">
                  {result.score}
                  <span className="text-base font-medium opacity-80">/100</span>
                </span>
                <span className="mt-1 text-xs font-semibold">{result.level}</span>
              </div>
            </div>

            {result.containedSecrets && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-white/90 px-4 py-3 text-sm text-amber-950">
                <strong className="font-semibold">Privacy shield active:</strong> Your text looked like it contained an OTP, PIN, or password. ScamShield removed those sensitive values from the incident summary and local scan log.
              </div>
            )}

            {result.zeroScoreNote && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-800">
                <strong className="font-semibold text-emerald-900">Important reminder:</strong> {result.zeroScoreNote}
              </div>
            )}

            <div className="mt-5 border-t border-black/10 pt-4">
              <h4 className={`text-sm font-bold ${style.headingText}`}>
                Recommended safety steps
              </h4>
              <ul className={`mt-2.5 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 ${style.bodyText}`}>
                {result.safetySteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2 leading-snug">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {result.urlCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenInspector}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span>Inspect {result.urlCount} Link{result.urlCount === 1 ? '' : 's'}</span>
                </button>
              )}
              {!result.isSafe && (
                <button
                  type="button"
                  onClick={onOpenPlaybooks}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Recovery Playbooks</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Matched Findings
              </h3>
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                {result.matchedRules.length} rule{result.matchedRules.length === 1 ? '' : 's'} matched
              </span>
            </div>

            {result.matchedRules.length === 0 ? (
              <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700">
                No scam rule matched this text. Remember to verify unexpected requests independently, especially voice notes, QR codes, or sudden changes in payment details.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {result.matchedRules.map((rule) => (
                  <div key={rule.id} className="p-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        {rule.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-600 whitespace-nowrap shrink-0">
                        <span>{rule.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold tabular-nums text-rose-700">
                          +{rule.weight} pts
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {rule.explanation}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Matched signals:{' '}
                      <span className="font-medium text-slate-800">
                        {rule.evidence.join(', ')}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Incident Summary
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Plain text summary safe to share with support teams. Raw OTPs, PINs, and passwords are left out.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    <span>Copied Summary</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>
            </div>

            <pre
              data-testid="incident-summary-box"
              className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800"
            >
              {result.incidentSummary}
            </pre>
          </section>
        </div>
      )}
    </div>
  );
}
