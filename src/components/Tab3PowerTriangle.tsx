import { useEffect, useRef, useState } from 'react';
import { BookOpen, Cog, Flame, Pause, Play, Zap } from 'lucide-react';
import { degToRad, fmtDeg, fmtRatio, fmtSide, ROLE_COLORS } from '../utils/math';

const BASE_P = 1000; // 1000 W active useful power

interface Tab3PowerTriangleProps {
  initialPhi?: number;
  onOpenGuide?: () => void;
}

export default function Tab3PowerTriangle({
  initialPhi,
  onOpenGuide,
}: Tab3PowerTriangleProps) {
  const [phi, setPhi] = useState<number>(initialPhi ?? 45);

  useEffect(() => {
    if (initialPhi !== undefined) {
      setPhi(Math.min(75, Math.max(0, Math.round(initialPhi))));
    }
  }, [initialPhi]);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [phaseTick, setPhaseTick] = useState<number>(0);
  const [scenarioNote, setScenarioNote] = useState<string>(
    'En elektromotor trenger magnetisering (reaktiv effekt Q) for å gå rundt.'
  );
  const animTimerRef = useRef<number | null>(null);

  // Smooth wave animation loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhaseTick((prev) => (prev + dt * 2.2) % (Math.PI * 2));
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Helper to smoothly animate phi to a target value
  const animatePhiTo = (targetPhi: number, startOverride?: number) => {
    if (animTimerRef.current) {
      cancelAnimationFrame(animTimerRef.current);
    }
    const startVal = startOverride !== undefined ? startOverride : phi;
    const startTime = performance.now();
    const duration = 650;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + (targetPhi - startVal) * eased);
      setPhi(next);
      if (progress < 1) {
        animTimerRef.current = requestAnimationFrame(tick);
      }
    };
    animTimerRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (animTimerRef.current) cancelAnimationFrame(animTimerRef.current);
    };
  }, []);

  const rad = degToRad(phi);
  const cosPhi = Math.cos(rad);
  const P = BASE_P;
  const Q = P * Math.tan(rad);
  const S = P / cosPhi;

  // Power triangle SVG coordinates
  const svgW = 500;
  const svgH = 360;
  const basePx = 190;
  const maxQPx = 220;
  const rawQPx = basePx * Math.tan(rad);
  const scale = rawQPx > maxQPx ? maxQPx / rawQPx : 1;

  const pPx = basePx * scale;
  const qPx = rawQPx * scale;

  const A = { x: 75, y: 295 };
  const C = { x: A.x + pPx, y: A.y };
  const B = { x: C.x, y: C.y - qPx };

  // Angle arc for phi
  const arcR = Math.min(48, pPx * 0.45);
  const arcEnd = {
    x: A.x + arcR * Math.cos(rad),
    y: A.y - arcR * Math.sin(rad),
  };

  // Sine wave SVG path generator
  const waveW = 520;
  const waveH = 270;
  const midY = waveH / 2;
  const leftPad = 42;
  const rightPad = 20;
  const plotW = waveW - leftPad - rightPad;
  const cycles = 1.75; // 1.75 cycles across plot

  const ampU = 64;
  // Current grows inversely with cos(phi) for constant P; visually capped at 105px so it fits
  const ampI = Math.min(104, ampU / Math.max(0.55, cosPhi));

  const buildWavePath = (amp: number, shiftRad: number) => {
    const pts: string[] = [];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = leftPad + t * plotW;
      const theta = t * cycles * Math.PI * 2 - phaseTick - shiftRad;
      const y = midY - amp * Math.sin(theta);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const pathU = buildWavePath(ampU, 0);
  const pathI = buildWavePath(ampI, rad);

  // Peak markers to illustrate phase difference phi
  // Find first peak of U in [0, 1] -> theta = pi/2
  const twoPi = Math.PI * 2;
  const findPeakX = (shiftRad: number) => {
    // theta = t * cycles * 2pi - phaseTick - shiftRad = pi/2 + 2pi*k
    const targetTheta = Math.PI / 2;
    let t = (targetTheta + phaseTick + shiftRad) / (cycles * twoPi);
    // wrap into visible region [0.05, 0.85]
    const periodT = 1 / cycles;
    while (t < 0.08) t += periodT;
    while (t > 0.82) t -= periodT;
    return leftPad + t * plotW;
  };

  const peakUX = findPeakX(0);
  // Current lags by phi
  const peakIX = peakUX + (rad / (cycles * twoPi)) * plotW;

  const handlePresetHeater = () => {
    setScenarioNote(
      'Varmeovn er ren ohmsk last: ingen blindeffekt (Q = 0), all strøm blir til varme!'
    );
    animatePhiTo(0);
  };

  const handlePresetMotor = () => {
    setScenarioNote(
      'Stor elektromotor: spoler lager magnetfelt (grønn pil Q), som trekker ekstra strøm fra nettet.'
    );
    animatePhiTo(45);
  };

  const handlePresetCapacitor = () => {
    setScenarioNote(
      'Kondensator koblet inn! Grønn pil (Q) krymper, S blir mindre, og strømforbruket blir mye mer effektivt.'
    );
    if (phi < 25) {
      animatePhiTo(18, 45);
    } else {
      animatePhiTo(18);
    }
  };

  const efficiencyPct = Math.round(cosPhi * 100);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Control Bar: Slider + Real-world Scenarios */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="slider-phi" className="text-base font-bold text-slate-900">
                Fasevinkel φ (fi)
              </label>
              <div className="flex items-center gap-3 sm:gap-4 font-mono tabular-nums">
                <span className="text-lg font-bold text-purple-700">{fmtDeg(phi)}</span>
                <span className="text-sm text-slate-400">|</span>
                <span className="text-sm sm:text-base font-bold text-slate-900">
                  cos φ = <span className="text-blue-700">{fmtRatio(cosPhi)}</span>
                </span>
              </div>
            </div>
            <input
              id="slider-phi"
              type="range"
              min={0}
              max={75}
              step={1}
              value={phi}
              onChange={(e) => {
                setPhi(Number(e.target.value));
                setScenarioNote(
                  Number(e.target.value) === 0
                    ? 'Ved φ = 0° er spenning og strøm helt i takt (cos φ = 1,00).'
                    : `Ved φ = ${e.target.value}° gjør ${Math.round(
                        Math.cos(degToRad(Number(e.target.value))) * 100
                      )} % av strømmen nyttig arbeid.`
                );
              }}
              className="w-full trig-slider"
            />
            <div className="flex justify-between text-[11px] sm:text-xs text-slate-500 mt-1.5 tabular-nums">
              <span>0° (1,00)</span>
              <span>45° (0,71)</span>
              <span>75° (0,26)</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-slate-500 mb-2">
              Test virkelige scenarier i verkstedet:
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePresetHeater}
                className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all cursor-pointer text-left whitespace-normal sm:whitespace-nowrap ${
                  phi === 0
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Varmeovn (φ = 0°, cos φ = 1)</span>
              </button>

              <button
                type="button"
                onClick={handlePresetMotor}
                className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all cursor-pointer text-left whitespace-normal sm:whitespace-nowrap ${
                  phi === 45
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <Cog className="w-4 h-4 shrink-0" />
                <span>Stor elektromotor (φ = 45°, cos φ = 0,71)</span>
              </button>

              <button
                type="button"
                onClick={handlePresetCapacitor}
                className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition-all cursor-pointer text-left whitespace-normal sm:whitespace-nowrap"
              >
                <Zap className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>Koble inn kondensator (fasekompensering)</span>
              </button>
            </div>
            <p className="text-xs text-slate-600 mt-2">{scenarioNote}</p>
          </div>
        </div>
      </div>

      {/* Split Screen: Left Power Triangle | Right Live AC Sine Wave */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* Left: Effekttrekanten (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">Effekttrekanten</h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Samme trekant som i matte, men nå med elektrisk effekt.
                </p>
              </div>
              <span className="font-mono text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
                P fast = {fmtSide(P)} W
              </span>
            </div>

            <div className="mt-4 bg-slate-50/70 border border-slate-200/80 rounded-lg overflow-hidden">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label={`Effekttrekanten ved fasevinkel ${phi} grader`}
              >
                <defs>
                  <pattern id="power-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
                  </pattern>
                  <marker
                    id="green-arrow"
                    markerWidth="8"
                    markerHeight="8"
                    refX="4"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M 0 1 L 7 4 L 0 7 z" fill={ROLE_COLORS.opp.hex} />
                  </marker>
                </defs>

                <rect width={svgW} height={svgH} fill="url(#power-grid)" />

                {phi > 0 && (
                  <polygon
                    points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`}
                    fill="#ffffff"
                    fillOpacity="0.85"
                  />
                )}

                {/* Right angle at C when phi > 2 */}
                {phi >= 3 && (
                  <path
                    d={`M ${C.x - 14} ${C.y} L ${C.x - 14} ${C.y - 14} L ${C.x} ${C.y - 14}`}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="1.8"
                  />
                )}

                {/* Phi arc */}
                {phi >= 3 && (
                  <>
                    <path
                      d={`M ${A.x} ${A.y} L ${A.x + arcR} ${A.y} A ${arcR} ${arcR} 0 0 0 ${arcEnd.x} ${arcEnd.y} Z`}
                      fill={ROLE_COLORS.angle.hex}
                      fillOpacity="0.18"
                    />
                    <path
                      d={`M ${A.x + arcR} ${A.y} A ${arcR} ${arcR} 0 0 0 ${arcEnd.x} ${arcEnd.y}`}
                      fill="none"
                      stroke={ROLE_COLORS.angle.hex}
                      strokeWidth="3"
                    />
                    <text
                      x={A.x + arcR + 10}
                      y={A.y - 10}
                      fill={ROLE_COLORS.angle.hex}
                      className="text-sm font-mono font-bold"
                    >
                      φ = {fmtDeg(phi)}
                    </text>
                  </>
                )}

                {/* Active power P (Orange/Red - bottom horizontal) */}
                <line
                  x1={A.x}
                  y1={A.y}
                  x2={C.x}
                  y2={C.y}
                  stroke={ROLE_COLORS.adj.hex}
                  strokeWidth="6"
                  strokeLinecap="round"
                />

                {/* Reactive power Q (Green vertical arrow) */}
                {phi > 0 && (
                  <line
                    x1={C.x}
                    y1={C.y}
                    x2={B.x}
                    y2={B.y + 6}
                    stroke={ROLE_COLORS.opp.hex}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    markerEnd="url(#green-arrow)"
                  />
                )}

                {/* Apparent power S (Blue hypotenuse) */}
                <line
                  x1={A.x}
                  y1={A.y - (phi === 0 ? 5 : 0)}
                  x2={B.x}
                  y2={B.y - (phi === 0 ? 5 : 0)}
                  stroke={ROLE_COLORS.hyp.hex}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />

                {/* Label P (below AC) */}
                <g transform={`translate(${(A.x + C.x) / 2}, ${A.y + 16})`}>
                  <rect x="-78" y="0" width="156" height="36" rx="6" fill="#fff7ed" stroke="#fed7aa" />
                  <text x="0" y="15" textAnchor="middle" fill="#c2410c" className="text-[11px] font-bold">
                    P · Aktiv (nytteeffekt)
                  </text>
                  <text x="0" y="29" textAnchor="middle" fill="#9a3412" className="text-[12px] font-mono font-bold">
                    {fmtSide(P)} W
                  </text>
                </g>

                {/* Label Q (right of BC) */}
                <g
                  transform={`translate(${C.x + 16}, ${
                    phi === 0 ? C.y - 18 : Math.min(C.y - 24, (B.y + C.y) / 2)
                  })`}
                >
                  <rect x="0" y="-18" width="144" height="36" rx="6" fill="#ecfdf5" stroke="#a7f3d0" />
                  <text x="72" y="-3" textAnchor="middle" fill="#047857" className="text-[11px] font-bold">
                    Q · Reaktiv (blindeffekt)
                  </text>
                  <text x="72" y="11" textAnchor="middle" fill="#065f46" className="text-[12px] font-mono font-bold">
                    {fmtSide(Q)} VAr
                  </text>
                </g>

                {/* Label S (above hypotenuse) */}
                <g
                  transform={`translate(${(A.x + B.x) / 2 - 14}, ${
                    phi === 0 ? A.y - 36 : (A.y + B.y) / 2 - 20
                  })`}
                >
                  <rect x="-74" y="-20" width="148" height="36" rx="6" fill="#eff6ff" stroke="#bfdbfe" />
                  <text x="0" y="-5" textAnchor="middle" fill="#1d4ed8" className="text-[11px] font-bold">
                    S · Tilsynelatende
                  </text>
                  <text x="0" y="9" textAnchor="middle" fill="#1e3a8a" className="text-[12px] font-mono font-bold">
                    {fmtSide(S)} VA
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Power formulas */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-xs font-semibold text-slate-500">Effektfaktor</div>
              <div className="font-mono text-sm font-bold mt-1 text-slate-900 tabular-nums">
                cos φ = <span className="text-orange-700">P</span> /{' '}
                <span className="text-blue-700">S</span> = {fmtRatio(cosPhi)}
              </div>
              <p className="text-[11px] text-slate-600 mt-1.5">
                <strong>Når:</strong> Når du vil se hvor effektivt strømmen brukes.
              </p>
            </div>
            <div className="bg-purple-50/70 border border-purple-200 rounded-lg p-3">
              <div className="text-xs font-semibold text-purple-800">
                Finn vinkel (invers cosinus)
              </div>
              <div className="font-mono text-sm font-bold mt-1 text-slate-900 tabular-nums">
                <span className="text-purple-700">φ</span> = cos⁻¹(<span className="text-orange-700">P</span> /{' '}
                <span className="text-blue-700">S</span>) = {fmtDeg(phi)}
              </div>
              <p className="text-[11px] text-purple-900/80 mt-1.5">
                <strong>Når:</strong> Når du kjenner P og S, men mangler vinkelen φ.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-xs font-semibold text-slate-500">Aktiv effekt</div>
              <div className="font-mono text-sm font-bold mt-1 text-slate-900 tabular-nums">
                <span className="text-orange-700">P</span> ={' '}
                <span className="text-blue-700">S</span> · cos φ
              </div>
              <p className="text-[11px] text-slate-600 mt-1.5">
                <strong>Når:</strong> Når du har S og cos φ og skal finne nytteeffekt (W).
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-xs font-semibold text-slate-500">Reaktiv effekt</div>
              <div className="font-mono text-sm font-bold mt-1 text-slate-900 tabular-nums">
                <span className="text-emerald-700">Q</span> ={' '}
                <span className="text-blue-700">S</span> · sin φ
              </div>
              <p className="text-[11px] text-slate-600 mt-1.5">
                <strong>Når:</strong> Når du skal dimensjonere kondensator (VAr).
              </p>
            </div>
          </div>
        </div>

        {/* Right: Live Animated Sine Wave (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Spenning (U) og Strøm (I)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Når φ øker, blir strømmen forskjøvet etter spenningen og større for samme nytteeffekt.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer shrink-0 whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Spill av'}</span>
              </button>
            </div>

            <div className="mt-4 bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
              <svg
                viewBox={`0 0 ${waveW} ${waveH}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Sinuskurve som viser spenning U og strøm I med faseforskyvning fi"
              >
                {/* Oscilloscope grid */}
                {[0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={f}
                    x1={leftPad}
                    y1={waveH * f}
                    x2={waveW - rightPad}
                    y2={waveH * f}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                ))}
                {[0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={f}
                    x1={leftPad + plotW * f}
                    y1={20}
                    x2={leftPad + plotW * f}
                    y2={waveH - 20}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                ))}

                {/* Zero axis */}
                <line
                  x1={leftPad}
                  y1={midY}
                  x2={waveW - rightPad}
                  y2={midY}
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text x={leftPad - 8} y={midY + 4} textAnchor="end" fill="#94a3b8" className="text-[11px] font-mono">
                  0
                </text>

                {/* Voltage wave U */}
                <path
                  d={pathU}
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Current wave I */}
                <path
                  d={pathI}
                  fill="none"
                  stroke="#fb923c"
                  strokeWidth="3"
                  strokeDasharray={phi === 0 ? '6 4' : undefined}
                  strokeLinecap="round"
                />

                {/* Phase shift indicator between peaks when phi >= 4 */}
                {phi >= 4 && peakIX < waveW - rightPad - 8 && (
                  <g>
                    <line
                      x1={peakUX}
                      y1={midY - ampU - 6}
                      x2={peakUX}
                      y2={26}
                      stroke="#a855f7"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={peakIX}
                      y1={midY - ampI - 6}
                      x2={peakIX}
                      y2={26}
                      stroke="#a855f7"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={peakUX}
                      y1={30}
                      x2={peakIX}
                      y2={30}
                      stroke="#c084fc"
                      strokeWidth="2.5"
                    />
                    <text
                      x={(peakUX + peakIX) / 2}
                      y={21}
                      textAnchor="middle"
                      fill="#e9d5ff"
                      className="text-[11px] font-mono font-bold"
                    >
                      φ = {fmtDeg(phi)}
                    </text>
                  </g>
                )}
              </svg>

              {/* Legend inside bottom of oscilloscope */}
              <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-blue-300">
                    <span className="w-4 h-0.5 bg-blue-400 inline-block" />
                    Spenning (U)
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-orange-300">
                    <span className="w-4 h-0.5 bg-orange-400 inline-block" />
                    Strøm (I)
                  </span>
                </div>
                <span className="font-mono text-slate-300 tabular-nums">
                  {phi === 0 ? 'I takt (φ = 0°)' : `Strøm henger ${fmtDeg(phi)} etter`}
                </span>
              </div>
            </div>
          </div>

          {/* Efficiency summary bar */}
          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-semibold text-slate-800">
                Utnyttelse av strømmen (effektfaktor)
              </span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {efficiencyPct} % nyttig arbeid
              </span>
            </div>
            <div className="h-3.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  efficiencyPct >= 90
                    ? 'bg-emerald-600'
                    : efficiencyPct >= 65
                    ? 'bg-orange-500'
                    : 'bg-red-600'
                }`}
                style={{ width: `${efficiencyPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Jo nærmere <span className="font-mono font-semibold">cos φ</span> er{' '}
              <span className="font-mono font-semibold">1,00</span>, jo mindre unødvendig strøm går i kablene.
            </p>
          </div>

          {/* Simple plain-language analogy */}
          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="leading-relaxed">
              <strong className="text-slate-900">Enkelt forklart:</strong> Tenk på et brusglass —{' '}
              <span className="font-semibold text-orange-700">P (brusen)</span> gjør nyttearbeid,{' '}
              <span className="font-semibold text-emerald-700">Q (skummet)</span> lager magnetfelt, og{' '}
              <span className="font-semibold text-blue-700">S (hele glasset)</span> er det sikringen må tåle.
            </p>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Forklaring & formler</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
