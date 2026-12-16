import { useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';

interface FormulaGuideModalProps {
  onClose: () => void;
  onGoToSimulator: (tab: 'triangle' | 'electro') => void;
  getSimulatorUrl: (tab: 'triangle' | 'electro') => string;
}

export default function FormulaGuideModal({
  onClose,
  onGoToSimulator,
  getSimulatorUrl,
}: FormulaGuideModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    const url = getSimulatorUrl('triangle');
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl max-w-3xl w-full max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-7 shadow-xl space-y-5 sm:space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="guide-title" className="text-lg sm:text-2xl font-bold text-slate-900">
              Formler og prinsipp — enkelt forklart
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Kort og praktisk oversikt uten vanskelige ord.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Lukk forklaring"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 0. Når bruker du hva? (Beslutningsguide) */}
        <section className="bg-slate-900 text-white rounded-xl p-4 sm:p-5 space-y-3">
          <h3 className="text-base font-bold">
            Når bruker du hva? (3-stegs huskeliste)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3">
              <p className="font-bold text-slate-100 mb-1">Steg 1: Vanlig eller invers?</p>
              <p className="text-slate-300">
                • Skal du finne en <strong className="text-white">side / effekt (W, VA, VAr)</strong>? Bruk vanlig <span className="font-mono font-bold text-white">sin / cos / tan</span>.
              </p>
              <p className="text-slate-300 mt-1">
                • Skal du finne en <strong className="text-purple-300">vinkel (°)</strong>? Bruk alltid invers <span className="font-mono font-bold text-purple-300">sin⁻¹ / cos⁻¹ / tan⁻¹</span> (trykk SHIFT først).
              </p>
            </div>
            <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3">
              <p className="font-bold text-slate-100 mb-1">Steg 2: Se på fargene som er med</p>
              <p className="text-slate-300">
                • <span className="font-bold text-emerald-300">Grønn</span> + <span className="font-bold text-blue-300">Blå</span> (Mot / Hyp eller Q / S) → <strong className="font-mono text-white">SIN</strong>
              </p>
              <p className="text-slate-300 mt-1">
                • <span className="font-bold text-orange-300">Oransje</span> + <span className="font-bold text-blue-300">Blå</span> (Hos / Hyp eller P / S) → <strong className="font-mono text-white">COS</strong>
              </p>
              <p className="text-slate-300 mt-1">
                • <span className="font-bold text-emerald-300">Grønn</span> + <span className="font-bold text-orange-300">Oransje</span> (når Blå/S mangler) → <strong className="font-mono text-white">TAN</strong>
              </p>
            </div>
          </div>
        </section>

        {/* 1. Grunnprinsippet */}
        <section className="space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            1. Hva er egentlig sinus, cosinus og tangens?
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            Tenk på en stige mot en vegg. Så lenge vinkelen mot bakken er den samme, er forholdet mellom sidene alltid helt likt — uansett om stigen er 2 meter eller 20 meter lang. Kalkulatoren bruker dette faste forholdstallet når du trykker <strong>SIN</strong>, <strong>COS</strong> eller <strong>TAN</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="font-mono font-bold text-slate-900">
                sin(v) = <span className="text-emerald-700">Mot</span> / <span className="text-blue-700">Hyp</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                <strong>Når?</strong> Når oppgaven handler om <span className="font-semibold text-emerald-700">Grønn</span> og <span className="font-semibold text-blue-700">Blå</span> (Q og S i elektro).
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="font-mono font-bold text-slate-900">
                cos(v) = <span className="text-orange-700">Hos</span> / <span className="text-blue-700">Hyp</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                <strong>Når?</strong> Når oppgaven handler om <span className="font-semibold text-orange-700">Oransje</span> og <span className="font-semibold text-blue-700">Blå</span> (P og S i elektro).
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="font-mono font-bold text-slate-900">
                tan(v) = <span className="text-emerald-700">Mot</span> / <span className="text-orange-700">Hos</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                <strong>Når?</strong> Når <span className="font-semibold text-blue-700">Blå</span> (Hyp/S) ikke er med — bare <span className="font-semibold text-emerald-700">Grønn</span> og <span className="font-semibold text-orange-700">Oransje</span>.
              </p>
            </div>
          </div>
        </section>

        {/* 2. Snu formel + Invers */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
            <h3 className="font-bold text-slate-900">2. Gang eller del når du snur formelen?</h3>
            <p className="text-slate-700 text-xs leading-relaxed">
              • Leter du etter tallet som står <strong>øverst</strong> (teller)? Da <strong>ganger</strong> du!
              <br />
              <span className="font-mono text-slate-900 font-semibold">
                Eks: <span className="text-orange-700">P</span> = <span className="text-blue-700">S</span> · cos φ
              </span>
            </p>
            <p className="text-slate-700 text-xs leading-relaxed">
              • Leter du etter tallet som står <strong>nederst</strong> (nevner)? Da <strong>deler</strong> du!
              <br />
              <span className="font-mono text-slate-900 font-semibold">
                Eks: <span className="text-blue-700">S</span> = <span className="text-orange-700">P</span> ÷ cos φ
              </span>
            </p>
          </div>

          <div className="bg-purple-50/70 border border-purple-200 rounded-lg p-4 space-y-2 text-sm">
            <h3 className="font-bold text-purple-900">3. Invers trigonometri (finn vinkelen)</h3>
            <p className="text-slate-700 text-xs leading-relaxed">
              Når du kjenner to sider (eller <strong>P</strong> og <strong>S</strong>) og skal finne vinkelen, går du baklengs med <strong>SHIFT</strong> på kalkulatoren:
            </p>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-xs font-semibold pt-1">
              <span><span className="text-purple-700">v</span> = sin⁻¹(Mot / Hyp)</span>
              <span><span className="text-purple-700">v</span> = cos⁻¹(Hos / Hyp)</span>
              <span><span className="text-purple-700">v</span> = tan⁻¹(Mot / Hos)</span>
              <span><span className="text-purple-700">φ</span> = cos⁻¹(P / S)</span>
            </div>
          </div>
        </section>

        {/* 4. Elektro-prinsippet */}
        <section className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
          <h3 className="font-bold text-slate-900">
            4. Hvorfor bruker elektrikere dette? (Brusglass-regelen)
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            Tenk deg et glass brus med skum på toppen:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
            <div className="bg-white border border-orange-200 rounded-md p-2.5">
              <span className="font-bold text-orange-700">P (Watt) = Selve brusen</span>
              <p className="text-slate-600 mt-0.5">Nyttig energi som gir varme, lys eller kraft på motorakslingen.</p>
            </div>
            <div className="bg-white border border-emerald-200 rounded-md p-2.5">
              <span className="font-bold text-emerald-700">Q (VAr) = Skummet</span>
              <p className="text-slate-600 mt-0.5">Magnetfelt i motorer og spoler. Gjør ikke nyttig arbeid, men tar plass i kabelen.</p>
            </div>
            <div className="bg-white border border-blue-200 rounded-md p-2.5">
              <span className="font-bold text-blue-700">S (VA) = Hele glasset</span>
              <p className="text-slate-600 mt-0.5">Total belastning som sikringer, trafoer og kabler må dimensjoneres for.</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 pt-1">
            <strong>cos φ</strong> forteller hvor mye «brus» du får i forhold til hele glasset: <span className="font-mono font-semibold text-slate-900">cos φ = 1,00</span> betyr null skum (100 % effektivt)!
          </p>
        </section>

        {/* Direct Links to Simulators */}
        <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => onGoToSimulator('triangle')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap"
            >
              <span>Åpne trekant-simulatoren</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onGoToSimulator('electro')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap"
            >
              <span>Åpne elektro-simulatoren</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Direkte link kopiert!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Kopier link til simulator</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
