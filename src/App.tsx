import { useState } from 'react';
import {
  LifeBuoy,
  Link2,
  Lock,
  Shield,
  ShieldCheck
} from 'lucide-react';
import {
  type TriageResult,
  analyzeMessage
} from './utils/scamEngine';
import {
  type LocalLogEntry,
  appendLocalLog,
  readLocalLog,
  readLogEnabled,
  saveLogEnabled,
  wipeLocalLog
} from './utils/localLog';
import { TriagePanel } from './components/TriagePanel';
import { InspectorPanel } from './components/InspectorPanel';
import { PlaybooksPanel } from './components/PlaybooksPanel';
import { PrivacyLogPanel } from './components/PrivacyLogPanel';

type TabId = 'triage' | 'inspector' | 'playbooks' | 'privacy';

interface TabConfig {
  id: TabId;
  label: string;
  shortLabel: string;
  activeClass: string;
  inactiveClass: string;
  iconColor: string;
}

const TABS: TabConfig[] = [
  {
    id: 'triage',
    label: 'Triage and Precheck',
    shortLabel: 'Triage',
    activeClass: 'bg-blue-700 text-white border-blue-700 shadow-sm',
    inactiveClass: 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100',
    iconColor: 'text-blue-700'
  },
  {
    id: 'inspector',
    label: 'URL and Sender Inspector',
    shortLabel: 'Link Check',
    activeClass: 'bg-teal-700 text-white border-teal-700 shadow-sm',
    inactiveClass: 'bg-teal-50 text-teal-900 border-teal-200 hover:bg-teal-100',
    iconColor: 'text-teal-700'
  },
  {
    id: 'playbooks',
    label: 'Recovery Playbooks',
    shortLabel: 'Playbooks',
    activeClass: 'bg-indigo-700 text-white border-indigo-700 shadow-sm',
    inactiveClass: 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100',
    iconColor: 'text-indigo-700'
  },
  {
    id: 'privacy',
    label: 'Privacy and Local Log',
    shortLabel: 'Privacy Log',
    activeClass: 'bg-amber-700 text-white border-amber-700 shadow-sm',
    inactiveClass: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100',
    iconColor: 'text-amber-700'
  }
];

function renderTabIcon(id: TabId, isActive: boolean, colorClass: string) {
  const cls = `h-4 w-4 shrink-0 ${isActive ? 'text-white' : colorClass}`;
  switch (id) {
    case 'triage':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'inspector':
      return <Link2 className={cls} aria-hidden="true" />;
    case 'playbooks':
      return <LifeBuoy className={cls} aria-hidden="true" />;
    case 'privacy':
      return <Lock className={cls} aria-hidden="true" />;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('triage');
  const [messageInput, setMessageInput] = useState('');
  const [inspectorInput, setInspectorInput] = useState('');
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [triageError, setTriageError] = useState<string | null>(null);
  const [logEnabled, setLogEnabled] = useState<boolean>(() => readLogEnabled());
  const [logEntries, setLogEntries] = useState<LocalLogEntry[]>(() => readLocalLog());

  const handleAnalyze = (overrideText?: string) => {
    const textToCheck = typeof overrideText === 'string' ? overrideText : messageInput;
    if (!textToCheck.trim()) {
      setTriageError('Please paste a message or URL before clicking Analyze Risk.');
      setTriageResult(null);
      return;
    }

    setTriageError(null);
    const analysis = analyzeMessage(textToCheck);
    setTriageResult(analysis);
    setInspectorInput(textToCheck);

    if (logEnabled) {
      const updated = appendLocalLog(analysis);
      setLogEntries(updated);
    }
  };

  const handleClearTriage = () => {
    setMessageInput('');
    setTriageResult(null);
    setTriageError(null);
  };

  const handleToggleLog = (enabled: boolean) => {
    setLogEnabled(enabled);
    saveLogEnabled(enabled);
  };

  const handleWipeLog = () => {
    wipeLocalLog();
    setLogEntries([]);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white">
                <Shield className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  ScamShield
                </h1>
                <p className="mt-1 text-sm text-slate-600 sm:text-base">
                  Paste a message or URL, try a demo, check links, or open a recovery guide.
                </p>
              </div>
            </div>
          </div>

          <nav
            aria-label="ScamShield sections"
            role="tablist"
            className="mt-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    isActive ? tab.activeClass : tab.inactiveClass
                  }`}
                >
                  {renderTabIcon(tab.id, isActive, tab.iconColor)}
                  <span className="truncate">{tab.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div
          id="panel-triage"
          role="tabpanel"
          aria-labelledby="tab-triage"
          hidden={activeTab !== 'triage'}
        >
          {activeTab === 'triage' && (
            <TriagePanel
              messageInput={messageInput}
              onMessageChange={(val) => {
                setMessageInput(val);
                if (triageError && val.trim()) setTriageError(null);
              }}
              result={triageResult}
              error={triageError}
              onAnalyze={handleAnalyze}
              onClear={handleClearTriage}
              onOpenInspector={() => {
                if (messageInput.trim()) setInspectorInput(messageInput);
                setActiveTab('inspector');
              }}
              onOpenPlaybooks={() => setActiveTab('playbooks')}
            />
          )}
        </div>

        <div
          id="panel-inspector"
          role="tabpanel"
          aria-labelledby="tab-inspector"
          hidden={activeTab !== 'inspector'}
        >
          {activeTab === 'inspector' && (
            <InspectorPanel
              input={inspectorInput}
              onInputChange={setInspectorInput}
              onClear={() => setInspectorInput('')}
            />
          )}
        </div>

        <div
          id="panel-playbooks"
          role="tabpanel"
          aria-labelledby="tab-playbooks"
          hidden={activeTab !== 'playbooks'}
        >
          {activeTab === 'playbooks' && <PlaybooksPanel />}
        </div>

        <div
          id="panel-privacy"
          role="tabpanel"
          aria-labelledby="tab-privacy"
          hidden={activeTab !== 'privacy'}
        >
          {activeTab === 'privacy' && (
            <PrivacyLogPanel
              entries={logEntries}
              logEnabled={logEnabled}
              onToggleLogEnabled={handleToggleLog}
              onWipeLog={handleWipeLog}
            />
          )}
        </div>
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            ScamShield runs offline inside your browser. Never share OTPs, PINs, or passwords with anyone.
          </p>
          <p className="whitespace-nowrap shrink-0">
            Local storage holds redacted summaries only
          </p>
        </div>
      </footer>
    </div>
  );
}
