import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  GraduationCap,
  Link2,
  Triangle,
  Zap,
} from 'lucide-react';
import Tab1Triangle from './components/Tab1Triangle';
import Tab2FormulaHelper from './components/Tab2FormulaHelper';
import Tab3PowerTriangle from './components/Tab3PowerTriangle';
import Tab4Practice from './components/Tab4Practice';
import FormulaGuideModal from './components/FormulaGuideModal';
import PWAInstallButton from './components/PWAInstallButton';
import OfflineIndicator from './components/OfflineIndicator';

type TabId = 'triangle' | 'formula' | 'electro' | 'practice';

const TABS: {
  id: TabId;
  slug: string;
  label: string;
  mobileLabel: string;
  icon: typeof Triangle;
}[] = [
  { id: 'triangle', slug: 'simulator', label: '1. Forstå trekanten', mobileLabel: 'Trekant', icon: Triangle },
  { id: 'formula', slug: 'formel', label: '2. Finn riktig formel', mobileLabel: 'Formel', icon: Calculator },
  { id: 'electro', slug: 'elektro', label: '3. Matte til Elektro', mobileLabel: 'Elektro', icon: Zap },
  { id: 'practice', slug: 'oving', label: '4. Øvingsoppgaver', mobileLabel: 'Øving', icon: GraduationCap },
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
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar (3-zone contract, compact height on mobile) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('triangle')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 min-h-[44px] flex items-center cursor-pointer"
          >
            ElektroTrig
          </button>

          {/* Zone 2: 4 concise single-line tab buttons (desktop) */}
          <nav
            aria-label="Hovedmeny"
            className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/80"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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

          {/* Zone 3: PWA Install + Formula Sheet */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-slate-900 hover:bg-slate-800 active:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Formler</span>
              <span className="hidden sm:inline">Forklaring & Formler</span>
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Consistent Color-Coding Reference Strip + Direct Simulator Link */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-slate-500 hidden sm:inline">Fargekode:</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs bg-blue-600 inline-block shrink-0" />
              <span>Blå: Hypotenus / S</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs bg-emerald-600 inline-block shrink-0" />
              <span>Grønn: Motstående / Q</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs bg-orange-600 inline-block shrink-0" />
              <span>Oransje: Hosliggende / P</span>
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <a
              href={getSimulatorUrl(activeTab === 'electro' ? 'electro' : 'triangle')}
              onClick={(e) => {
                e.preventDefault();
                handleOpenSimulator(activeTab === 'electro' ? 'electro' : 'triangle');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap min-h-[36px]"
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>Direkte link til simulatoren</span>
            </a>
            <button
              type="button"
              onClick={handleCopyDirectSimulatorLink}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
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

      {/* Main Content Workspace (bottom padding reserves space for fixed mobile tab bar) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-8 pb-24 md:pb-8">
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

      {/* Fixed Thumb-Friendly Mobile Bottom Tab Bar */}
      <nav
        aria-label="Hovedmeny mobil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
                  active
                    ? 'text-slate-900 font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                {active && (
                  <span className="absolute top-0 inset-x-4 h-[3px] rounded-b-full bg-slate-900" />
                )}
                <Icon
                  className={`w-5 h-5 shrink-0 ${active ? 'text-slate-900' : 'text-slate-500'}`}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span className="text-[11px] leading-none tracking-tight">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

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
