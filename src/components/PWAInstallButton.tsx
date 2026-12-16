import { useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export default function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome !== 'unavailable') return;
    }
    setShowInstructions(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Lagre appen på startskjermen"
        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {isInstallable ? (
          <Download className="w-4 h-4 text-blue-700 shrink-0" />
        ) : (
          <Smartphone className="w-4 h-4 text-blue-700 shrink-0" />
        )}
        <span className="sm:hidden">Startskjerm</span>
        <span className="hidden sm:inline">Lagre på startskjerm</span>
      </button>

      {showInstructions && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowInstructions(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md max-h-[88dvh] overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 id="pwa-install-title" className="text-lg font-bold text-slate-900">
                  Lagre ElektroTrig på startskjermen
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Åpne den som en vanlig app på mobilen — virker også uten nett.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                aria-label="Lukk veileder"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInIframe && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 leading-relaxed">
                <strong>Tips:</strong> Du ser nå siden i en forhåndsvisning. Åpne GitHub Pages-lenken direkte i <strong>Safari</strong> (iPhone) eller <strong>Chrome</strong> (Android) for å lagre den på startskjermen.
              </div>
            )}

            {isIOS ? (
              <div className="space-y-3 text-sm text-slate-800">
                <p className="font-semibold text-slate-900">Slik gjør du det på iPhone / iPad (Safari):</p>
                <ol className="space-y-2.5 text-xs sm:text-sm">
                  <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>Trykk på</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-300 font-semibold text-blue-700">
                        <Share className="w-3.5 h-3.5" /> Del
                      </span>
                      <span>nederst (eller øverst) i Safari.</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>Bla ned og velg</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-300 font-semibold text-slate-900">
                        <PlusSquare className="w-3.5 h-3.5" /> Legg til på Hjem-skjerm
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>Trykk <strong>Legg til</strong> øverst til høyre.</span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-slate-800">
                <p className="font-semibold text-slate-900">Slik gjør du det på Android / Chrome:</p>
                <ol className="space-y-2.5 text-xs sm:text-sm">
                  <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>Trykk på menyen</span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-white border border-slate-300 font-semibold text-slate-900">
                        <MoreVertical className="w-3.5 h-3.5" /> Tre prikker
                      </span>
                      <span>øverst til høyre i nettleseren.</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>
                      Velg <strong>Legg til på startsiden</strong> eller <strong>Installer app</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>Trykk <strong>Installer / Legg til</strong> for å lagre ikonet.</span>
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              Skjønner!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
