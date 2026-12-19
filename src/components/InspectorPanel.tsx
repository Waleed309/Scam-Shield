import { useMemo } from 'react';
import {
  AlertTriangle,
  Globe,
  Link2,
  Mail,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import { inspectUrlsAndSenders, type UrlFlag } from '../utils/scamEngine';

interface InspectorPanelProps {
  input: string;
  onInputChange: (value: string) => void;
  onClear: () => void;
}

const SAMPLE_LINK_TEXT =
  'Urgent notice from security@verify.login.example or call +92 300 1234567. Open http://login.verify.bankalert.example/update or https://xn--pypal-4ve.com/signin or https://bit.ly/bankguard.apk right away.';

function getFlagTone(severity: UrlFlag['severity']): string {
  if (severity === 'High') return 'text-rose-800 bg-rose-50 border-rose-200';
  if (severity === 'Medium') return 'text-amber-900 bg-amber-50 border-amber-200';
  return 'text-slate-700 bg-slate-50 border-slate-200';
}

export function InspectorPanel({
  input,
  onInputChange,
  onClear
}: InspectorPanelProps) {
  const inspection = useMemo(() => {
    if (!input.trim()) return null;
    return inspectUrlsAndSenders(input);
  }, [input]);

  return (
    <div className="panel-enter space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              URL and Sender Inspector
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              All checks stay strictly offline in your browser with no outside requests. Extract links, hostnames, emails, and phone numbers safely.
            </p>
          </div>
          <span className="text-xs font-semibold text-teal-800 whitespace-nowrap shrink-0">
            Offline check only
          </span>
        </div>

        <div className="mt-4">
          <label
            htmlFor="inspector-input"
            className="block text-sm font-medium text-slate-800"
          >
            Paste links, emails, or a full message
          </label>
          <textarea
            id="inspector-input"
            rows={4}
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder="Example: http://login.verify.bank.example/update or https://xn--pypal-4ve.com"
            className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 font-mono text-xs leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 transition-colors focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onInputChange(SAMPLE_LINK_TEXT)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span>Load Sample Links</span>
          </button>

          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </section>

      {!inspection && (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
          <Globe className="mx-auto h-7 w-7 text-teal-700" aria-hidden="true" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            No text inspected yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Paste a link or suspicious email above to inspect plain HTTP warnings, punycode lookalikes, and login or verify style subdomains without opening the site.
          </p>
        </section>
      )}

      {inspection && (
        <div className="space-y-6" data-testid="inspector-results">
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">URLs extracted</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                {inspection.urls.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Senders found</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                {inspection.senders.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Risk flags</p>
              <p
                className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                  inspection.totalFlags > 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {inspection.totalFlags}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="text-lg font-bold text-slate-900">
              Extracted URLs and Hostnames
            </h3>

            {inspection.urls.length === 0 ? (
              <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
                No website links were found in this text. If you received a QR code or voice note instead, verify the sender directly on an official channel.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {inspection.urls.map((item, idx) => (
                  <article
                    key={`${item.raw}_${idx}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <p className="break-all font-mono text-sm font-bold text-slate-900">
                        {item.hostname}
                      </p>
                      <span className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
                        Protocol: {item.protocol === 'unspecified' ? 'Not shown' : item.protocol.replace(':', '').toUpperCase()} · {item.flags.length} flag{item.flags.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <p className="mt-1.5 break-all font-mono text-xs text-slate-600">
                      {item.displayUrl}
                    </p>

                    {item.flags.length === 0 ? (
                      <p className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-800">
                        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>No common link tricks flagged. Still verify the brand domain spelling manually.</span>
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {item.flags.map((flag) => (
                          <div
                            key={`${item.raw}_${flag.code}`}
                            className={`rounded-lg border px-3 py-2 text-xs ${getFlagTone(flag.severity)}`}
                          >
                            <p className="flex items-center gap-1.5 font-semibold">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{flag.label}</span>
                              <span aria-hidden="true">·</span>
                              <span>{flag.severity}</span>
                            </p>
                            <p className="mt-0.5 leading-relaxed opacity-90">
                              {flag.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="text-lg font-bold text-slate-900">
              Extracted Senders
            </h3>

            {inspection.senders.length === 0 ? (
              <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
                No email addresses or phone numbers were detected in this text.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {inspection.senders.map((sender, idx) => (
                  <div key={`${sender.value}_${idx}`} className="p-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <p className="flex items-center gap-2 break-all font-mono text-sm font-semibold text-slate-900">
                        <Mail className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                        <span>{sender.value}</span>
                      </p>
                      <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                        {sender.kind}
                        {sender.hostname ? ` · Host: ${sender.hostname}` : ''}
                      </span>
                    </div>

                    {sender.flags.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {sender.flags.map((flag) => (
                          <div
                            key={`${sender.value}_${flag.code}`}
                            className={`rounded-lg border px-3 py-2 text-xs ${getFlagTone(flag.severity)}`}
                          >
                            <p className="font-semibold">
                              {flag.label} · {flag.severity}
                            </p>
                            <p className="mt-0.5 leading-relaxed opacity-90">
                              {flag.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
