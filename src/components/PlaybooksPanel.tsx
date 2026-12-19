import { useEffect, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  LifeBuoy,
  RotateCcw
} from 'lucide-react';
import {
  FALLBACK_PLAYBOOKS,
  type Playbook,
  loadPlaybooks
} from '../utils/playbooks';
import {
  readChecklistProgress,
  saveChecklistProgress
} from '../utils/localLog';

export function PlaybooksPanel() {
  const [playbooks, setPlaybooks] = useState<Playbook[]>(FALLBACK_PLAYBOOKS);
  const [source, setSource] = useState<'loading' | 'json' | 'fallback'>('loading');
  const [selectedId, setSelectedId] = useState<Playbook['id']>('whatsapp_takeover');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() =>
    readChecklistProgress()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadPlaybooks().then((result) => {
      if (!active) return;
      setPlaybooks(result.playbooks);
      setSource(result.source);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentPlaybook =
    playbooks.find((item) => item.id === selectedId) ?? playbooks[0];

  const toggleStep = (stepId: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      saveChecklistProgress(next);
      return next;
    });
  };

  const resetCurrentProgress = () => {
    setCheckedSteps((prev) => {
      const next = { ...prev };
      for (const step of currentPlaybook.steps) {
        delete next[step.id];
      }
      saveChecklistProgress(next);
      return next;
    });
  };

  const copyTemplate = async (id: string, body: string) => {
    try {
      await navigator.clipboard.writeText(body);
    } catch {
      const area = document.createElement('textarea');
      area.value = body;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2000);
  };

  const completedCount = currentPlaybook.steps.filter(
    (step) => Boolean(checkedSteps[step.id])
  ).length;
  const totalCount = currentPlaybook.steps.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="panel-enter space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Recovery Playbooks
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Step by step recovery checklists and ready to copy report templates after a hack, takeover, or clicked link.
            </p>
          </div>
          <span className="text-xs font-medium text-indigo-800 whitespace-nowrap shrink-0">
            {source === 'json'
              ? 'Loaded from playbooks.json'
              : source === 'fallback'
              ? 'Using built in guide'
              : 'Loading guide...'}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {playbooks.map((playbook) => {
            const isSelected = playbook.id === currentPlaybook.id;
            const done = playbook.steps.filter((s) => Boolean(checkedSteps[s.id])).length;
            return (
              <button
                key={playbook.id}
                type="button"
                onClick={() => setSelectedId(playbook.id)}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                    <LifeBuoy
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-indigo-700' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{playbook.title}</span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {playbook.subtitle}
                </p>
                <p className="mt-2 font-mono text-xs font-semibold tabular-nums text-indigo-800">
                  {done} of {playbook.steps.length} steps checked
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {currentPlaybook.title}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {currentPlaybook.urgencyNote}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs font-bold tabular-nums text-indigo-800">
              {percent}% complete
            </span>
            <button
              type="button"
              onClick={resetCurrentProgress}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-indigo-600 transition-all duration-200"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="mt-5 space-y-2.5">
          {currentPlaybook.steps.map((step, index) => {
            const isChecked = Boolean(checkedSteps[step.id]);
            return (
              <label
                key={step.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  isChecked
                    ? 'border-indigo-200 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleStep(step.id)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-indigo-700 cursor-pointer"
                />
                <div className="min-w-0">
                  <p
                    className={`text-sm font-semibold ${
                      isChecked ? 'text-indigo-950 line-through opacity-80' : 'text-slate-900'
                    }`}
                  >
                    {index + 1}. {step.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {step.detail}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h3 className="text-lg font-bold text-slate-900">
          Copyable Support and Bank Templates
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Fill in the bracketed blanks before sending. Never paste raw OTPs, PINs, or passwords into any email or form.
        </p>

        <div className="mt-4 space-y-4">
          {currentPlaybook.templates.map((template) => {
            const isCopied = copiedId === template.id;
            return (
              <article
                key={template.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {template.label}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Send to: {template.recipient} · Subject: {template.subject}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyTemplate(template.id, template.body)}
                    className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Template</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-800">
                  {template.body}
                </pre>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
