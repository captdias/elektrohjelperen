import { useEffect, useState } from 'react';
import { ArrowLeftRight, ArrowRight, BookOpen, Eye } from 'lucide-react';
import { degToRad, fmtDeg, fmtRatio, fmtSide, ROLE_COLORS } from '../utils/math';

interface Tab1TriangleProps {
  initialAngle?: number;
  initialHyp?: number;
  onOpenGuide?: () => void;
  onGoToElectro?: () => void;
}

export default function Tab1Triangle({
  initialAngle,
  initialHyp,
  onOpenGuide,
  onGoToElectro,
}: Tab1TriangleProps) {
  const [angleA, setAngleA] = useState<number>(initialAngle ?? 35);
  const [hypotenuse, setHypotenuse] = useState<number>(initialHyp ?? 50);
  const [viewFrom, setViewFrom] = useState<'A' | 'B'>('A');
  const [formulaMode, setFormulaMode] = useState<'standard' | 'inverse'>('standard');

  useEffect(() => {
    if (initialAngle !== undefined) {
      setAngleA(Math.min(80, Math.max(10, Math.round(initialAngle))));
      setViewFrom('A');
    }
  }, [initialAngle]);

  useEffect(() => {
    if (initialHyp !== undefined) {
      setHypotenuse(Math.min(100, Math.max(10, Math.round(initialHyp))));
    }
  }, [initialHyp]);

  const activeAngle = viewFrom === 'A' ? angleA : 90 - angleA;
  const otherAngle = 90 - activeAngle;

  // Triangle side lengths
  const oppLength = hypotenuse * Math.sin(degToRad(activeAngle));
  const adjLength = hypotenuse * Math.cos(degToRad(activeAngle));

  // Side lengths geometrically on the fixed A (bottom-left), C (bottom-right), B (top-right) triangle
  const sideBC = hypotenuse * Math.sin(degToRad(angleA)); // vertical right side
  const sideAC = hypotenuse * Math.cos(degToRad(angleA)); // horizontal bottom side

  // SVG Geometry
  const svgW = 640;
  const svgH = 440;
  const visualHyp = 155 + ((hypotenuse - 10) / 90) * 185;
  const triW = visualHyp * Math.cos(degToRad(angleA));
  const triH = visualHyp * Math.sin(degToRad(angleA));

  const cx = 320;
  const cy = 225;
  const C = { x: cx + triW / 2, y: cy + triH / 2 };
  const A = { x: cx - triW / 2, y: cy + triH / 2 };
  const B = { x: cx + triW / 2, y: cy - triH / 2 };

  // Midpoints for side labels
  const midAB = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  const midBC = { x: B.x, y: (B.y + C.y) / 2 };
  const midAC = { x: (A.x + C.x) / 2, y: C.y };

  // Colors & roles based on viewing corner
  const bcIsOpp = viewFrom === 'A';
  const bcColor = bcIsOpp ? ROLE_COLORS.opp.hex : ROLE_COLORS.adj.hex;
  const acColor = bcIsOpp ? ROLE_COLORS.adj.hex : ROLE_COLORS.opp.hex;
  const bcRole = bcIsOpp ? 'Motstående' : 'Hosliggende';
  const acRole = bcIsOpp ? 'Hosliggende' : 'Motstående';

  // Eye position smoothly animates between A and B using CSS transform
  // Offset slightly outward/along bisector so it never covers the corner or letters
  const eyePosA = { x: A.x - 28, y: A.y - 20 };
  const eyePosB = { x: B.x - 20, y: B.y - 28 };
  const currentEyePos = viewFrom === 'A' ? eyePosA : eyePosB;

  // Sightline starts from active corner and goes to midpoint of opposite side
  const sightStart = viewFrom === 'A' ? A : B;
  const sightEnd = viewFrom === 'A' ? midBC : midAC;

  // Angle arc paths
  const arcR = 42;
  // Arc at A: from horizontal (angle 0) up to hypotenuse (-angleA)
  const arcAEnd = {
    x: A.x + arcR * Math.cos(degToRad(angleA)),
    y: A.y - arcR * Math.sin(degToRad(angleA)),
  };
  const arcAPath = `M ${A.x + arcR} ${A.y} A ${arcR} ${arcR} 0 0 0 ${arcAEnd.x} ${arcAEnd.y}`;
  const arcAFill = `M ${A.x} ${A.y} L ${A.x + arcR} ${A.y} A ${arcR} ${arcR} 0 0 0 ${arcAEnd.x} ${arcAEnd.y} Z`;

  // Arc at B: from vertical down (90 deg down) to hypotenuse (180 - angleA)
  const arcBStart = { x: B.x, y: B.y + arcR };
  const arcBEnd = {
    x: B.x - arcR * Math.cos(degToRad(angleA)),
    y: B.y + arcR * Math.sin(degToRad(angleA)),
  };
  const arcBPath = `M ${arcBStart.x} ${arcBStart.y} A ${arcR} ${arcR} 0 0 1 ${arcBEnd.x} ${arcBEnd.y}`;
  const arcBFill = `M ${B.x} ${B.y} L ${arcBStart.x} ${arcBStart.y} A ${arcR} ${arcR} 0 0 1 ${arcBEnd.x} ${arcBEnd.y} Z`;

  // Trig ratios
  const sinVal = Math.sin(degToRad(activeAngle));
  const cosVal = Math.cos(degToRad(activeAngle));
  const tanVal = Math.tan(degToRad(activeAngle));

  const handleAngleSlider = (val: number) => {
    if (viewFrom === 'A') {
      setAngleA(val);
    } else {
      setAngleA(90 - val);
    }
  };

  // Visual bar scale (normalize max bar width to max of hyp, opp, adj)
  const maxBar = Math.max(hypotenuse, oppLength, adjLength, 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
      {/* Left / Main Visual Stage (7 cols) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Se trekanten fra vinkel {viewFrom}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Øyet ser rett mot <span className="font-semibold text-emerald-700">Motstående</span>, mens{' '}
              <span className="font-semibold text-orange-700">Hosliggende</span> ligger inntil øyet.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setViewFrom((prev) => (prev === 'A' ? 'B' : 'A'))}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer whitespace-normal sm:whitespace-nowrap text-center leading-snug shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" />
            <span>Bytt hvilken vinkel vi ser fra (vinkel A / vinkel B)</span>
          </button>
        </div>

        {/* SVG Triangle Stage */}
        <div className="relative mt-4 bg-slate-50/70 border border-slate-200/80 rounded-lg overflow-hidden">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label={`Interaktiv rettvinklet trekant sett fra vinkel ${viewFrom} på ${fmtDeg(activeAngle)}`}
          >
            <defs>
              {/* Subtle blueprint grid */}
              <pattern id="trig-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
              </pattern>
              <filter id="orange-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width={svgW} height={svgH} fill="url(#trig-grid)" />

            {/* Triangle subtle fill */}
            <polygon
              points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`}
              fill="#ffffff"
              fillOpacity="0.85"
            />

            {/* Right angle marker at C */}
            <path
              d={`M ${C.x - 18} ${C.y} L ${C.x - 18} ${C.y - 18} L ${C.x} ${C.y - 18}`}
              fill="none"
              stroke="#64748b"
              strokeWidth="2"
            />
            <circle cx={C.x - 9} cy={C.y - 9} r="2" fill="#64748b" />

            {/* Angle arcs */}
            {/* Angle A arc */}
            <path
              d={arcAFill}
              fill={viewFrom === 'A' ? ROLE_COLORS.angle.hex : '#94a3b8'}
              fillOpacity={viewFrom === 'A' ? 0.22 : 0.1}
            />
            <path
              d={arcAPath}
              fill="none"
              stroke={viewFrom === 'A' ? ROLE_COLORS.angle.hex : '#94a3b8'}
              strokeWidth={viewFrom === 'A' ? 3.5 : 1.5}
            />

            {/* Angle B arc */}
            <path
              d={arcBFill}
              fill={viewFrom === 'B' ? ROLE_COLORS.angle.hex : '#94a3b8'}
              fillOpacity={viewFrom === 'B' ? 0.22 : 0.1}
            />
            <path
              d={arcBPath}
              fill="none"
              stroke={viewFrom === 'B' ? ROLE_COLORS.angle.hex : '#94a3b8'}
              strokeWidth={viewFrom === 'B' ? 3.5 : 1.5}
            />

            {/* Hosliggende soft glow layer */}
            {viewFrom === 'A' ? (
              <line
                x1={A.x}
                y1={A.y}
                x2={C.x}
                y2={C.y}
                stroke={ROLE_COLORS.adj.hex}
                strokeWidth="15"
                strokeOpacity="0.24"
                strokeLinecap="round"
              />
            ) : (
              <line
                x1={B.x}
                y1={B.y}
                x2={C.x}
                y2={C.y}
                stroke={ROLE_COLORS.adj.hex}
                strokeWidth="15"
                strokeOpacity="0.24"
                strokeLinecap="round"
              />
            )}

            {/* Dashed sightline from active corner across to Motstående */}
            <line
              x1={sightStart.x}
              y1={sightStart.y}
              x2={sightEnd.x}
              y2={sightEnd.y}
              stroke={ROLE_COLORS.opp.hex}
              strokeWidth="2.5"
              strokeDasharray="7 6"
              strokeOpacity="0.85"
            />
            <circle cx={sightEnd.x} cy={sightEnd.y} r="6" fill={ROLE_COLORS.opp.hex} fillOpacity="0.25" />
            <circle cx={sightEnd.x} cy={sightEnd.y} r="3.5" fill={ROLE_COLORS.opp.hex} />

            {/* Side BC (Vertical Right) */}
            <line
              x1={B.x}
              y1={B.y}
              x2={C.x}
              y2={C.y}
              stroke={bcColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />

            {/* Side AC (Horizontal Bottom) */}
            <line
              x1={A.x}
              y1={A.y}
              x2={C.x}
              y2={C.y}
              stroke={acColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />

            {/* Side AB (Hypotenus - always Blue) */}
            <line
              x1={A.x}
              y1={A.y}
              x2={B.x}
              y2={B.y}
              stroke={ROLE_COLORS.hyp.hex}
              strokeWidth="5.5"
              strokeLinecap="round"
            />

            {/* Vertex labels */}
            <text
              x={A.x - 16}
              y={A.y + 22}
              textAnchor="middle"
              className="text-sm font-bold"
              fill={viewFrom === 'A' ? ROLE_COLORS.angle.hex : '#475569'}
            >
              A ({fmtDeg(angleA)})
            </text>
            <text
              x={B.x + 22}
              y={B.y - 12}
              textAnchor="middle"
              className="text-sm font-bold"
              fill={viewFrom === 'B' ? ROLE_COLORS.angle.hex : '#475569'}
            >
              B ({fmtDeg(90 - angleA)})
            </text>
            <text
              x={C.x + 18}
              y={C.y + 20}
              textAnchor="middle"
              className="text-xs font-semibold"
              fill="#64748b"
            >
              90°
            </text>

            {/* Hypotenus label (rotated or offset top-left of AB) */}
            <g transform={`translate(${midAB.x - 18}, ${midAB.y - 16})`}>
              <rect
                x="-64"
                y="-22"
                width="128"
                height="36"
                rx="6"
                fill="#eff6ff"
                stroke="#bfdbfe"
                strokeWidth="1"
              />
              <text
                x="0"
                y="-7"
                textAnchor="middle"
                fill="#1d4ed8"
                className="text-[11px] font-bold"
              >
                Hypotenus
              </text>
              <text
                x="0"
                y="8"
                textAnchor="middle"
                fill="#1e3a8a"
                className="text-[12px] font-mono font-bold"
              >
                {fmtSide(hypotenuse)}
              </text>
            </g>

            {/* Side BC label (right of BC) */}
            <g transform={`translate(${midBC.x + 14}, ${midBC.y})`}>
              <rect
                x="0"
                y="-19"
                width="96"
                height="38"
                rx="6"
                fill={bcIsOpp ? '#ecfdf5' : '#fff7ed'}
                stroke={bcIsOpp ? '#a7f3d0' : '#fed7aa'}
                strokeWidth="1"
              />
              <text
                x="48"
                y="-3"
                textAnchor="middle"
                fill={bcIsOpp ? '#047857' : '#c2410c'}
                className="text-[11px] font-bold"
              >
                {bcRole}
              </text>
              <text
                x="48"
                y="12"
                textAnchor="middle"
                fill={bcIsOpp ? '#065f46' : '#9a3412'}
                className="text-[12px] font-mono font-bold"
              >
                {fmtSide(sideBC)}
              </text>
            </g>

            {/* Side AC label (below AC) */}
            <g transform={`translate(${midAC.x}, ${midAC.y + 14})`}>
              <rect
                x="-50"
                y="0"
                width="100"
                height="38"
                rx="6"
                fill={bcIsOpp ? '#fff7ed' : '#ecfdf5'}
                stroke={bcIsOpp ? '#fed7aa' : '#a7f3d0'}
                strokeWidth="1"
              />
              <text
                x="0"
                y="16"
                textAnchor="middle"
                fill={bcIsOpp ? '#c2410c' : '#047857'}
                className="text-[11px] font-bold"
              >
                {acRole}
              </text>
              <text
                x="0"
                y="31"
                textAnchor="middle"
                fill={bcIsOpp ? '#9a3412' : '#065f46'}
                className="text-[12px] font-mono font-bold"
              >
                {fmtSide(sideAC)}
              </text>
            </g>

            {/* Animated Eye Badge that glides between corner A and corner B */}
            <g
              style={{
                transform: `translate(${currentEyePos.x}px, ${currentEyePos.y}px)`,
                transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <circle
                cx="0"
                cy="0"
                r="18"
                fill={ROLE_COLORS.angle.hex}
                stroke="#ffffff"
                strokeWidth="3"
              />
              <g transform="translate(-10, -10)">
                <Eye width={20} height={20} color="#ffffff" strokeWidth={2.2} />
              </g>
            </g>
          </svg>

          {/* Compact sightline legend inside bottom-left of canvas */}
          <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-5 border-t-2 border-dashed"
                style={{ borderColor: ROLE_COLORS.opp.hex }}
              />
              <span>Stiplet siktelinje peker alltid rett på Motstående katet</span>
            </div>
            <div className="font-medium text-slate-700 tabular-nums">
              Aktiv vinkel <span className="text-purple-700 font-bold">v = {fmtDeg(activeAngle)}</span> · Den andre spisse vinkelen er {fmtDeg(otherAngle)}
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="slider-angle" className="text-sm font-semibold text-slate-900">
                Vinkel {viewFrom} (v)
              </label>
              <span className="font-mono text-base font-bold text-purple-700 tabular-nums">
                {fmtDeg(activeAngle)}
              </span>
            </div>
            <input
              id="slider-angle"
              type="range"
              min={10}
              max={80}
              step={1}
              value={activeAngle}
              onChange={(e) => handleAngleSlider(Number(e.target.value))}
              className="w-full trig-slider"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1.5 tabular-nums">
              <span>10°</span>
              <span>45°</span>
              <span>80°</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="slider-hyp" className="text-sm font-semibold text-blue-700">
                Hypotenus (lengde)
              </label>
              <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                {fmtSide(hypotenuse)}
              </span>
            </div>
            <input
              id="slider-hyp"
              type="range"
              min={10}
              max={100}
              step={1}
              value={hypotenuse}
              onChange={(e) => setHypotenuse(Number(e.target.value))}
              className="w-full trig-slider"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1.5 tabular-nums">
              <span>10</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Color-Coded Formulas + Visual Ratio Bars (5 cols) */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {formulaMode === 'standard'
                  ? 'Formlene med farger og tall'
                  : 'Invers trigonometri (finn vinkelen)'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {formulaMode === 'standard'
                  ? 'Tallene i brøken har samme farge som sidene i trekanten.'
                  : 'Når du kjenner to sider, går du baklengs (sin⁻¹, cos⁻¹, tan⁻¹) for å finne vinkelen.'}
              </p>
            </div>
          </div>

          <div className="mt-3 inline-flex items-stretch p-1 bg-slate-100 rounded-lg border border-slate-200 w-full gap-1">
            <button
              type="button"
              onClick={() => setFormulaMode('standard')}
              className={`flex-1 min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-normal leading-tight text-center ${
                formulaMode === 'standard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vanlig (sin, cos, tan)
            </button>
            <button
              type="button"
              onClick={() => setFormulaMode('inverse')}
              className={`flex-1 min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-normal leading-tight text-center ${
                formulaMode === 'inverse'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Invers (sin⁻¹, cos⁻¹, tan⁻¹)
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* SIN / INV SIN */}
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-slate-900">
                    {formulaMode === 'standard' ? (
                      <>sin({fmtDeg(activeAngle)}) =</>
                    ) : (
                      <>
                        <span className="text-purple-700">v</span> = sin⁻¹
                      </>
                    )}
                  </span>
                  <div className="inline-flex flex-col items-center font-mono text-sm leading-tight">
                    <span className="font-bold text-emerald-700 px-1.5">
                      Motstående ({fmtSide(oppLength)})
                    </span>
                    <span className="w-full h-px bg-slate-400 my-0.5" />
                    <span className="font-bold text-blue-700 px-1.5">
                      Hypotenus ({fmtSide(hypotenuse)})
                    </span>
                  </div>
                </div>
                <div
                  className={`font-mono text-lg font-bold tabular-nums ${
                    formulaMode === 'inverse' ? 'text-purple-700' : 'text-slate-900'
                  }`}
                >
                  = {formulaMode === 'standard' ? fmtRatio(sinVal) : fmtDeg(activeAngle)}
                </div>
              </div>

              {/* Visual Ratio Bar */}
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 sm:w-24 text-emerald-700 font-semibold shrink-0">Motstående</span>
                  <div className="flex-1 h-3 bg-slate-200/70 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-150"
                      style={{ width: `${(oppLength / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-emerald-700 font-semibold tabular-nums">
                    {fmtSide(oppLength)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 sm:w-24 text-blue-700 font-semibold shrink-0">Hypotenus</span>
                  <div className="flex-1 h-3 bg-slate-200/70 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-150"
                      style={{ width: `${(hypotenuse / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-blue-700 font-semibold tabular-nums">
                    {fmtSide(hypotenuse)}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
                <strong className="text-slate-900">Når bruker du denne?</strong>{' '}
                {formulaMode === 'standard'
                  ? 'Når Grønn (Motstående) og Blå (Hypotenus) er med i oppgaven.'
                  : 'Når du kjenner Grønn + Blå og skal finne vinkelen.'}
              </p>
            </div>

            {/* COS / INV COS */}
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-slate-900">
                    {formulaMode === 'standard' ? (
                      <>cos({fmtDeg(activeAngle)}) =</>
                    ) : (
                      <>
                        <span className="text-purple-700">v</span> = cos⁻¹
                      </>
                    )}
                  </span>
                  <div className="inline-flex flex-col items-center font-mono text-sm leading-tight">
                    <span className="font-bold text-orange-700 px-1.5">
                      Hosliggende ({fmtSide(adjLength)})
                    </span>
                    <span className="w-full h-px bg-slate-400 my-0.5" />
                    <span className="font-bold text-blue-700 px-1.5">
                      Hypotenus ({fmtSide(hypotenuse)})
                    </span>
                  </div>
                </div>
                <div
                  className={`font-mono text-lg font-bold tabular-nums ${
                    formulaMode === 'inverse' ? 'text-purple-700' : 'text-slate-900'
                  }`}
                >
                  = {formulaMode === 'standard' ? fmtRatio(cosVal) : fmtDeg(activeAngle)}
                </div>
              </div>

              {/* Visual Ratio Bar */}
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 sm:w-24 text-orange-700 font-semibold shrink-0">Hosliggende</span>
                  <div className="flex-1 h-3 bg-slate-200/70 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-orange-600 transition-all duration-150"
                      style={{ width: `${(adjLength / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-orange-700 font-semibold tabular-nums">
                    {fmtSide(adjLength)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 sm:w-24 text-blue-700 font-semibold shrink-0">Hypotenus</span>
                  <div className="flex-1 h-3 bg-slate-200/70 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-150"
                      style={{ width: `${(hypotenuse / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-blue-700 font-semibold tabular-nums">
                    {fmtSide(hypotenuse)}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
                <strong className="text-slate-900">Når bruker du denne?</strong>{' '}
                {formulaMode === 'standard'
                  ? 'Når Oransje (Hosliggende) og Blå (Hypotenus) er med i oppgaven.'
                  : 'Når du kjenner Oransje + Blå og skal finne vinkelen.'}
              </p>
            </div>

            {/* TAN / INV TAN */}
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-slate-900">
                    {formulaMode === 'standard' ? (
                      <>tan({fmtDeg(activeAngle)}) =</>
                    ) : (
                      <>
                        <span className="text-purple-700">v</span> = tan⁻¹
                      </>
                    )}
                  </span>
                  <div className="inline-flex flex-col items-center font-mono text-sm leading-tight">
                    <span className="font-bold text-emerald-700 px-1.5">
                      Motstående ({fmtSide(oppLength)})
                    </span>
                    <span className="w-full h-px bg-slate-400 my-0.5" />
                    <span className="font-bold text-orange-700 px-1.5">
                      Hosliggende ({fmtSide(adjLength)})
                    </span>
                  </div>
                </div>
                <div
                  className={`font-mono text-lg font-bold tabular-nums ${
                    formulaMode === 'inverse' ? 'text-purple-700' : 'text-slate-900'
                  }`}
                >
                  = {formulaMode === 'standard' ? fmtRatio(tanVal) : fmtDeg(activeAngle)}
                </div>
              </div>

              {/* Visual Ratio Bar */}
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 sm:w-24 text-emerald-700 font-semibold shrink-0">Motstående</span>
                  <div className="flex-1 h-3 bg-slate-200/70 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-150"
                      style={{ width: `${(oppLength / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-emerald-700 font-semibold tabular-nums">
                    {fmtSide(oppLength)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-20 sm:w-24 text-orange-700 font-semibold shrink-0">Hosliggende</span>
                  <div className="flex-1 h-3 bg-slate-200/70 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-orange-600 transition-all duration-150"
                      style={{ width: `${(adjLength / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-orange-700 font-semibold tabular-nums">
                    {fmtSide(adjLength)}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
                <strong className="text-slate-900">Når bruker du denne?</strong>{' '}
                {formulaMode === 'standard'
                  ? 'Når Blå (Hypotenus) mangler, og bare Grønn + Oransje er med.'
                  : 'Når du kjenner Grønn + Oransje (uten Blå) og skal finne vinkelen.'}
              </p>
            </div>
          </div>
        </div>

        {/* Short memory rule + Direct links */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 text-sm text-slate-700 space-y-3">
          <div>
            <p className="font-semibold text-slate-900 mb-1">
              {formulaMode === 'standard' ? 'Prinsippet enkelt forklart' : 'Når bruker du invers trigonometri?'}
            </p>
            <p className="leading-relaxed text-xs sm:text-sm">
              {formulaMode === 'standard' ? (
                <>
                  Uansett hvor stor trekanten er, har samme vinkel alltid det samme forholdet mellom sidene.{' '}
                  <span className="font-bold text-blue-700">Hypotenusen</span> er alltid lengst, mens{' '}
                  <span className="font-bold text-emerald-700">Motstående</span> og{' '}
                  <span className="font-bold text-orange-700">Hosliggende</span> bytter plass etter hvilket hjørne øyet står i.
                </>
              ) : (
                <>
                  Når du kjenner to sider i trekanten, bruker du <span className="font-mono font-bold text-purple-700">sin⁻¹</span>,{' '}
                  <span className="font-mono font-bold text-purple-700">cos⁻¹</span> eller{' '}
                  <span className="font-mono font-bold text-purple-700">tan⁻¹</span> (trykk <span className="font-mono font-bold">SHIFT</span> først på kalkulatoren) for å finne vinkelen.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer whitespace-normal sm:whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Les hele prinsipp-guiden</span>
              </button>
            )}
            {onGoToElectro && (
              <button
                type="button"
                onClick={onGoToElectro}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-800 cursor-pointer whitespace-normal sm:whitespace-nowrap"
              >
                <span>Gå til Elektro-simulatoren</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
