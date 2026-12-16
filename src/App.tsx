import { useEffect, useState } from 'react';
import { BookOpen, Check, Link2 } from 'lucide-react';
import Tab1Triangle from './components/Tab1Triangle';
import Tab2FormulaHelper from './components/Tab2FormulaHelper';
import Tab3PowerTriangle from './components/Tab3PowerTriangle';
import Tab4Practice from './components/Tab4Practice';
import FormulaGuideModal from './components/FormulaGuideModal';

type TabId = 'triangle' | 'formula' | 'electro' | 'practice';

const TABS: { id: TabId; slug: string; label: string; shortLabel: string }[] = [
  { id: 'triangle', slug: 'simulator', label: '1. Forstå trekanten', shortLabel: '1. Trekanten' },
  { id: 'formula', slug: 'formel', label: '2. Finn riktig formel', shortLabel: '2. Formel' },
  { id: 'electro', slug: 'elektro', label: '3. Matte til Elektro', shortLabel: '3. Elektro' },
  { id: 'practice', slug: 'oving', label: '4. Øvingsoppgaver', shortLabel: '4. Øving' },
];

function getInitialTabFromUrl(): TabId {
  if (typeof window === 'undefined') return 'triangle';
  const params = new URLSearchParams(window.location.search);
  const fane = (params.get('fane') || params.get('tab') || '').toLowerCase();
  const hash = window.location.hash.replace('#', '').toLowerCase();

  const key = fane || hash;
  if (key === 'formel' || key === 'formula') return 'formula';
  if (key === 'elektro' || key === 'electro' || key === 'elektro-simulator') return 'electro';
  if (key === 'oving' || key === 'practice') return 'practice';
  if (key === 'simulator' || key === 'trekanten' || key === 'triangle') return 'triangle';
  return 'triangle';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(getInitialTabFromUrl);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [simAngle, setSimAngle] = useState<number | undefined>(undefined);
  const [simHyp, setSimHyp] = useState<number | undefined>(undefined);
  const [simPhi, setSimPhi] = useState<number | undefined>(undefined);
  const [copiedDirectLink, setCopiedDirectLink] = useState<boolean>(false);

  const getSimulatorUrl = (tab: 'triangle' | 'electro' = 'triangle') => {
    if (typeof window === 'undefined') return `?fane=${tab === 'electro' ? 'elektro' : 'simulator'}`;
    const url = new URL(window.location.href);
    url.searchParams.set('fane', tab === 'electro' ? 'elektro' : 'simulator');
    url.hash = tab === 'electro' ? 'elektro-simulator' : 'simulator';
    return url.toString();
  };

  useEffect(() => {
    const tabMeta = TABS.find((t) => t.id === activeTab);
    if (!tabMeta) return;
    const url = new URL(window.location.href);
    url.searchParams.set('fane', tabMeta.slug);
    if (activeTab === 'triangle') {
      url.hash = 'simulator';
    } else if (activeTab === 'electro') {
      url.hash = 'elektro-simulator';
    } else {
      url.hash = '';
    }
    window.history.replaceState(null, '', url.toString());
  }, [activeTab]);

  const handleOpenSimulator = (
    tab: 'triangle' | 'electro',
    angle?: number,
    hyp?: number
  ) => {
    if (tab === 'triangle') {
      if (angle !== undefined) setSimAngle(angle);
      if (hyp !== undefined) setSimHyp(hyp);
    } else {
      if (angle !== undefined) setSimPhi(angle);
    }
    setShowGuide(false);
    setActiveTab(tab);
  };

  const handleCopyDirectSimulatorLink = async () => {
    const targetSim = activeTab === 'electro' ? 'electro' : 'triangle';
    const url = getSimulatorUrl(targetSim);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedDirectLink(true);
      setTimeout(() => setCopiedDirectLink(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('triangle')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ElektroTrig
          </button>

          {/* Zone 2: 4 concise single-line tab buttons (desktop) */}
          <nav
            aria-label="Hovedmeny"
            className="hidden md:flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200/80"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-md text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Easy Explanation & Formula Sheet) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Forklaring & Formler</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <nav
          aria-label="Hovedmeny mobil"
          className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1.5 overflow-x-auto"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tab.shortLabel}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Consistent Color-Coding Reference Strip + Direct Simulator Link */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="font-semibold text-slate-500">Fargekode:</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
              <span className="w-3 h-3 rounded-xs bg-blue-600 inline-block shrink-0" />
              <span>Blå = Hypotenus / S (VA)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block shrink-0" />
              <span>Grønn = Motstående / Q (VAr)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">
              <span className="w-3 h-3 rounded-xs bg-orange-600 inline-block shrink-0" />
              <span>Oransje = Hosliggende / P (W)</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={getSimulatorUrl(activeTab === 'electro' ? 'electro' : 'triangle')}
              onClick={(e) => {
                e.preventDefault();
                handleOpenSimulator(activeTab === 'electro' ? 'electro' : 'triangle');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>Direkte link til simulatoren</span>
            </a>
            <button
              type="button"
              onClick={handleCopyDirectSimulatorLink}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              {copiedDirectLink ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700">Kopiert!</span>
                </>
              ) : (
                <span>Kopier link</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'triangle' && (
          <Tab1Triangle
            initialAngle={simAngle}
            initialHyp={simHyp}
            onOpenGuide={() => setShowGuide(true)}
            onGoToElectro={() => handleOpenSimulator('electro')}
          />
        )}
        {activeTab === 'formula' && (
          <Tab2FormulaHelper
            onOpenSimulator={(ang, hyp) => handleOpenSimulator('triangle', ang, hyp)}
          />
        )}
        {activeTab === 'electro' && (
          <Tab3PowerTriangle
            initialPhi={simPhi}
            onOpenGuide={() => setShowGuide(true)}
          />
        )}
        {activeTab === 'practice' && (
          <Tab4Practice
            onOpenSimulator={(tab, ang) => handleOpenSimulator(tab, ang)}
          />
        )}
      </main>

      {/* Easy-to-understand Principles & Formulas Modal */}
      {showGuide && (
        <FormulaGuideModal
          onClose={() => setShowGuide(false)}
          onGoToSimulator={(tab) => handleOpenSimulator(tab)}
          getSimulatorUrl={getSimulatorUrl}
        />
      )}
    </div>
  );
}
