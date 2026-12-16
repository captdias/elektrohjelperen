import { useState } from 'react';
import { ArrowRight, Calculator, Check, AlertTriangle } from 'lucide-react';
import {
  degToRad,
  fmtDeg,
  fmtSide,
  parseNumInput,
  radToDeg,
  ROLE_COLORS,
} from '../utils/math';

type KnownKey = 'angle' | 'hyp' | 'opp' | 'adj';
type FormulaType = 'sin' | 'cos' | 'tan';

interface ItemMeta {
  key: KnownKey;
  label: string;
  unit: string;
  placeholder: string;
  defaultVal: string;
  colorClass: string;
  borderActive: string;
  bgActive: string;
  hex: string;
}

const ITEMS: ItemMeta[] = [
  {
    key: 'angle',
    label: 'Vinkel v',
    unit: '°',
    placeholder: 'f.eks. 35',
    defaultVal: '35',
    colorClass: 'text-purple-700',
    borderActive: 'border-purple-500',
    bgActive: 'bg-purple-50',
    hex: ROLE_COLORS.angle.hex,
  },
  {
    key: 'hyp',
    label: 'Hypotenus',
    unit: '',
    placeholder: 'f.eks. 50',
    defaultVal: '50',
    colorClass: 'text-blue-700',
    borderActive: 'border-blue-500',
    bgActive: 'bg-blue-50',
    hex: ROLE_COLORS.hyp.hex,
  },
  {
    key: 'opp',
    label: 'Motstående',
    unit: '',
    placeholder: 'f.eks. 28',
    defaultVal: '28',
    colorClass: 'text-emerald-700',
    borderActive: 'border-emerald-500',
    bgActive: 'bg-emerald-50',
    hex: ROLE_COLORS.opp.hex,
  },
  {
    key: 'adj',
    label: 'Hosliggende',
    unit: '',
    placeholder: 'f.eks. 40',
    defaultVal: '40',
    colorClass: 'text-orange-700',
    borderActive: 'border-orange-500',
    bgActive: 'bg-orange-50',
    hex: ROLE_COLORS.adj.hex,
  },
];

function getLabel(k: KnownKey) {
  return ITEMS.find((i) => i.key === k)!.label;
}

function getColorClass(k: KnownKey) {
  return ITEMS.find((i) => i.key === k)!.colorClass;
}

interface Tab2FormulaHelperProps {
  onOpenSimulator?: (angle: number, hyp: number) => void;
}

export default function Tab2FormulaHelper({ onOpenSimulator }: Tab2FormulaHelperProps) {
  const [selected, setSelected] = useState<KnownKey[]>(['angle', 'hyp']);
  const [values, setValues] = useState<Record<KnownKey, string>>({
    angle: '35',
    hyp: '50',
    opp: '28',
    adj: '40',
  });
  const [preferredTarget, setPreferredTarget] = useState<KnownKey>('opp');

  const toggleKnown = (key: KnownKey) => {
    setSelected((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key);
      }
      if (prev.length >= 2) {
        return [prev[1], key];
      }
      return [...prev, key];
    });
  };

  // Determine available targets & active formula
  const hasTwo = selected.length === 2;
  const hasAngle = selected.includes('angle');
  const otherSide = selected.find((k) => k !== 'angle');

  let possibleTargets: KnownKey[] = [];
  if (hasTwo) {
    if (!hasAngle) {
      possibleTargets = ['angle'];
    } else {
      possibleTargets = (['hyp', 'opp', 'adj'] as KnownKey[]).filter(
        (k) => k !== otherSide
      );
    }
  }

  const target: KnownKey | null =
    possibleTargets.length === 0
      ? null
      : possibleTargets.includes(preferredTarget)
      ? preferredTarget
      : possibleTargets[0];

  // Determine which formula (sin, cos, tan) applies
  const getFormula = (): FormulaType | null => {
    if (!hasTwo || !target) return null;
    const involved = new Set<KnownKey>([...selected, target]);
    if (involved.has('opp') && involved.has('hyp')) return 'sin';
    if (involved.has('adj') && involved.has('hyp')) return 'cos';
    if (involved.has('opp') && involved.has('adj')) return 'tan';
    return null;
  };

  const activeFormula = getFormula();

  // Compute numerical result + validation + step-by-step guide
  interface Solution {
    error?: string;
    resultStr: string;
    resultNum: number;
    baseFormula: { left: string; numLabel: string; numKey: KnownKey; denLabel: string; denKey: KnownKey };
    step2: string;
    step3Title: string;
    step3Expr: string;
    step4: string;
    calcKeys: { label: string; accent?: 'shift' | 'fn' | 'eq' }[];
    calcTip: string;
    triAngle: number;
    triHyp: number;
    triOpp: number;
    triAdj: number;
  }

  const solve = (): Solution | null => {
    if (!hasTwo || !target || !activeFormula) return null;

    const vAngle = parseNumInput(values.angle);
    const vHyp = parseNumInput(values.hyp);
    const vOpp = parseNumInput(values.opp);
    const vAdj = parseNumInput(values.adj);

    if (selected.includes('angle')) {
      if (isNaN(vAngle) || vAngle <= 0 || vAngle >= 90) {
        return {
          error: 'Vinkel v må være mellom 1° og 89°.',
          resultStr: '',
          resultNum: 0,
          baseFormula: { left: '', numLabel: '', numKey: 'opp', denLabel: '', denKey: 'hyp' },
          step2: '',
          step3Title: '',
          step3Expr: '',
          step4: '',
          calcKeys: [],
          calcTip: '',
          triAngle: 35,
          triHyp: 50,
          triOpp: 28.7,
          triAdj: 41,
        };
      }
    }

    for (const k of selected) {
      if (k !== 'angle') {
        const val = k === 'hyp' ? vHyp : k === 'opp' ? vOpp : vAdj;
        if (isNaN(val) || val <= 0) {
          return {
            error: `Skriv inn et positivt tall for ${getLabel(k)}.`,
            resultStr: '',
            resultNum: 0,
            baseFormula: { left: '', numLabel: '', numKey: 'opp', denLabel: '', denKey: 'hyp' },
            step2: '',
            step3Title: '',
            step3Expr: '',
            step4: '',
            calcKeys: [],
            calcTip: '',
            triAngle: 35,
            triHyp: 50,
            triOpp: 28.7,
            triAdj: 41,
          };
        }
      }
    }

    // Check impossible right triangle (katet >= hypotenus)
    if (selected.includes('hyp') && selected.includes('opp') && vOpp >= vHyp) {
      return {
        error: 'Motstående katet kan ikke være større enn eller lik Hypotenusen.',
        resultStr: '',
        resultNum: 0,
        baseFormula: { left: '', numLabel: '', numKey: 'opp', denLabel: '', denKey: 'hyp' },
        step2: '',
        step3Title: '',
        step3Expr: '',
        step4: '',
        calcKeys: [],
        calcTip: '',
        triAngle: 35,
        triHyp: 50,
        triOpp: 28.7,
        triAdj: 41,
      };
    }
    if (selected.includes('hyp') && selected.includes('adj') && vAdj >= vHyp) {
      return {
        error: 'Hosliggende katet kan ikke være større enn eller lik Hypotenusen.',
        resultStr: '',
        resultNum: 0,
        baseFormula: { left: '', numLabel: '', numKey: 'adj', denLabel: '', denKey: 'hyp' },
        step2: '',
        step3Title: '',
        step3Expr: '',
        step4: '',
        calcKeys: [],
        calcTip: '',
        triAngle: 35,
        triHyp: 50,
        triOpp: 28.7,
        triAdj: 41,
      };
    }

    const fnUpper = activeFormula.toUpperCase();

    // Case 1: Finding angle (inverse trig)
    if (target === 'angle') {
      let ratio = 0;
      let numVal = 0;
      let denVal = 0;
      let numKey: KnownKey = 'opp';
      let denKey: KnownKey = 'hyp';

      if (activeFormula === 'sin') {
        numVal = vOpp;
        denVal = vHyp;
        numKey = 'opp';
        denKey = 'hyp';
        ratio = vOpp / vHyp;
      } else if (activeFormula === 'cos') {
        numVal = vAdj;
        denVal = vHyp;
        numKey = 'adj';
        denKey = 'hyp';
        ratio = vAdj / vHyp;
      } else {
        numVal = vOpp;
        denVal = vAdj;
        numKey = 'opp';
        denKey = 'adj';
        ratio = vOpp / vAdj;
      }

      const deg =
        activeFormula === 'sin'
          ? radToDeg(Math.asin(ratio))
          : activeFormula === 'cos'
          ? radToDeg(Math.acos(ratio))
          : radToDeg(Math.atan(ratio));

      const hypFinal =
        activeFormula === 'tan' ? Math.hypot(vOpp, vAdj) : vHyp;
      const oppFinal =
        activeFormula === 'cos' ? vHyp * Math.sin(degToRad(deg)) : vOpp;
      const adjFinal =
        activeFormula === 'sin' ? vHyp * Math.cos(degToRad(deg)) : vAdj;

      return {
        resultNum: deg,
        resultStr: fmtDeg(deg),
        baseFormula: {
          left: `${activeFormula}(v)`,
          numLabel: getLabel(numKey),
          numKey,
          denLabel: getLabel(denKey),
          denKey,
        },
        step2: `${activeFormula}(v) = ${fmtSide(numVal)} / ${fmtSide(denVal)}`,
        step3Title: `Bruk omvendt ${activeFormula} (${activeFormula}⁻¹) for å finne vinkelen:`,
        step3Expr: `v = ${activeFormula}⁻¹(${fmtSide(numVal)} ÷ ${fmtSide(denVal)})`,
        step4: `v = ${fmtDeg(deg)}`,
        calcKeys: [
          { label: 'SHIFT', accent: 'shift' },
          { label: fnUpper, accent: 'fn' },
          { label: '(' },
          { label: fmtSide(numVal) },
          { label: '÷' },
          { label: fmtSide(denVal) },
          { label: ')' },
          { label: '=', accent: 'eq' },
        ],
        calcTip: `På kalkulatoren bruker du SHIFT (eller 2nd) + ${fnUpper} for å få ${activeFormula}⁻¹. Husk at kalkulatoren må stå på DEG!`,
        triAngle: Math.round(deg),
        triHyp: hypFinal,
        triOpp: oppFinal,
        triAdj: adjFinal,
      };
    }

    // Case 2: Angle is known, solving for a side
    const ang = Math.round(vAngle);
    const rad = degToRad(ang);
    let numKey: KnownKey = 'opp';
    let denKey: KnownKey = 'hyp';
    let numText = '';
    let denText = '';
    let result = 0;
    let step3Title = '';
    let step3Expr = '';
    let calcKeys: { label: string; accent?: 'shift' | 'fn' | 'eq' }[] = [];

    if (activeFormula === 'sin') {
      numKey = 'opp';
      denKey = 'hyp';
      if (target === 'opp') {
        // opp = hyp * sin(v)
        result = vHyp * Math.sin(rad);
        numText = 'Motstående';
        denText = fmtSide(vHyp);
        step3Title = 'Den ukjente står øverst (teller) → Gang med Hypotenus:';
        step3Expr = `Motstående = ${fmtSide(vHyp)} · sin(${ang}°)`;
        calcKeys = [
          { label: fmtSide(vHyp) },
          { label: '×' },
          { label: 'SIN', accent: 'fn' },
          { label: String(ang) },
          { label: '=', accent: 'eq' },
        ];
      } else {
        // hyp = opp / sin(v)
        result = vOpp / Math.sin(rad);
        numText = fmtSide(vOpp);
        denText = 'Hypotenus';
        step3Title = 'Den ukjente står nederst (nevner) → Del på sin(v):';
        step3Expr = `Hypotenus = ${fmtSide(vOpp)} ÷ sin(${ang}°)`;
        calcKeys = [
          { label: fmtSide(vOpp) },
          { label: '÷' },
          { label: 'SIN', accent: 'fn' },
          { label: String(ang) },
          { label: '=', accent: 'eq' },
        ];
      }
    } else if (activeFormula === 'cos') {
      numKey = 'adj';
      denKey = 'hyp';
      if (target === 'adj') {
        result = vHyp * Math.cos(rad);
        numText = 'Hosliggende';
        denText = fmtSide(vHyp);
        step3Title = 'Den ukjente står øverst (teller) → Gang med Hypotenus:';
        step3Expr = `Hosliggende = ${fmtSide(vHyp)} · cos(${ang}°)`;
        calcKeys = [
          { label: fmtSide(vHyp) },
          { label: '×' },
          { label: 'COS', accent: 'fn' },
          { label: String(ang) },
          { label: '=', accent: 'eq' },
        ];
      } else {
        result = vAdj / Math.cos(rad);
        numText = fmtSide(vAdj);
        denText = 'Hypotenus';
        step3Title = 'Den ukjente står nederst (nevner) → Del på cos(v):';
        step3Expr = `Hypotenus = ${fmtSide(vAdj)} ÷ cos(${ang}°)`;
        calcKeys = [
          { label: fmtSide(vAdj) },
          { label: '÷' },
          { label: 'COS', accent: 'fn' },
          { label: String(ang) },
          { label: '=', accent: 'eq' },
        ];
      }
    } else {
      // tan
      numKey = 'opp';
      denKey = 'adj';
      if (target === 'opp') {
        result = vAdj * Math.tan(rad);
        numText = 'Motstående';
        denText = fmtSide(vAdj);
        step3Title = 'Den ukjente står øverst (teller) → Gang med Hosliggende:';
        step3Expr = `Motstående = ${fmtSide(vAdj)} · tan(${ang}°)`;
        calcKeys = [
          { label: fmtSide(vAdj) },
          { label: '×' },
          { label: 'TAN', accent: 'fn' },
          { label: String(ang) },
          { label: '=', accent: 'eq' },
        ];
      } else {
        result = vOpp / Math.tan(rad);
        numText = fmtSide(vOpp);
        denText = 'Hosliggende';
        step3Title = 'Den ukjente står nederst (nevner) → Del på tan(v):';
        step3Expr = `Hosliggende = ${fmtSide(vOpp)} ÷ tan(${ang}°)`;
        calcKeys = [
          { label: fmtSide(vOpp) },
          { label: '÷' },
          { label: 'TAN', accent: 'fn' },
          { label: String(ang) },
          { label: '=', accent: 'eq' },
        ];
      }
    }

    const triHyp =
      selected.includes('hyp')
        ? vHyp
        : target === 'hyp'
        ? result
        : activeFormula === 'tan'
        ? (selected.includes('opp') ? vOpp : result) / Math.sin(rad)
        : 50;
    const triOpp = triHyp * Math.sin(rad);
    const triAdj = triHyp * Math.cos(rad);

    return {
      resultNum: result,
      resultStr: fmtSide(result),
      baseFormula: {
        left: `${activeFormula}(${ang}°)`,
        numLabel: getLabel(numKey),
        numKey,
        denLabel: getLabel(denKey),
        denKey,
      },
      step2: `${activeFormula}(${ang}°) = ${numText} / ${denText}`,
      step3Title,
      step3Expr,
      step4: `${getLabel(target)} = ${fmtSide(result)}`,
      calcKeys,
      calcTip: 'Sjekk at kalkulatoren viser DEG i displayet før du regner ut.',
      triAngle: ang,
      triHyp,
      triOpp,
      triAdj,
    };
  };

  const solution = solve();

  // Mini triangle SVG helper
  const renderMiniTriangle = () => {
    const ang = solution ? Math.min(75, Math.max(15, solution.triAngle)) : 35;
    const w = 160;
    const h = Math.min(125, Math.max(55, w * Math.tan(degToRad(ang))));
    const ax = 48;
    const ay = 148;
    const cx = ax + w;
    const cy = ay;
    const bx = cx;
    const by = cy - h;

    const labelFor = (k: KnownKey) => {
      if (selected.includes(k)) {
        const num = parseNumInput(values[k]);
        if (!isNaN(num)) {
          return k === 'angle' ? fmtDeg(num) : fmtSide(num);
        }
      }
      if (target === k) return '?';
      return '';
    };

    return (
      <svg viewBox="0 0 280 185" className="w-full h-auto max-w-[280px] mx-auto">
        {/* Right angle */}
        <path
          d={`M ${cx - 12} ${cy} L ${cx - 12} ${cy - 12} L ${cx} ${cy - 12}`}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
        {/* Angle arc */}
        <path
          d={`M ${ax + 26} ${ay} A 26 26 0 0 0 ${ax + 26 * Math.cos(degToRad(ang))} ${
            ay - 26 * Math.sin(degToRad(ang))
          }`}
          fill="none"
          stroke={ROLE_COLORS.angle.hex}
          strokeWidth="2.5"
        />
        {/* Sides */}
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={ROLE_COLORS.hyp.hex} strokeWidth="4" strokeLinecap="round" />
        <line x1={bx} y1={by} x2={cx} y2={cy} stroke={ROLE_COLORS.opp.hex} strokeWidth="4" strokeLinecap="round" />
        <line x1={ax} y1={ay} x2={cx} y2={cy} stroke={ROLE_COLORS.adj.hex} strokeWidth="4" strokeLinecap="round" />

        {/* Labels */}
        <text x={ax - 6} y={ay - 10} textAnchor="end" fill={ROLE_COLORS.angle.hex} className="text-xs font-mono font-bold">
          {labelFor('angle') || 'v'}
        </text>
        <text
          x={(ax + bx) / 2 - 14}
          y={(ay + by) / 2 - 8}
          textAnchor="end"
          fill={ROLE_COLORS.hyp.hex}
          className="text-xs font-mono font-bold"
        >
          {labelFor('hyp') ? `Hyp: ${labelFor('hyp')}` : ''}
        </text>
        <text
          x={cx + 10}
          y={(by + cy) / 2 + 4}
          textAnchor="start"
          fill={ROLE_COLORS.opp.hex}
          className="text-xs font-mono font-bold"
        >
          {labelFor('opp') ? `Mot: ${labelFor('opp')}` : ''}
        </text>
        <text
          x={(ax + cx) / 2}
          y={cy + 20}
          textAnchor="middle"
          fill={ROLE_COLORS.adj.hex}
          className="text-xs font-mono font-bold"
        >
          {labelFor('adj') ? `Hos: ${labelFor('adj')}` : ''}
        </text>
      </svg>
    );
  };

  const formulaCards: {
    id: FormulaType;
    title: string;
    num: string;
    numCls: string;
    den: string;
    denCls: string;
    whenText: string;
  }[] = [
    {
      id: 'sin',
      title: 'sin(v)',
      num: 'Motstående',
      numCls: 'text-emerald-700',
      den: 'Hypotenus',
      denCls: 'text-blue-700',
      whenText: 'Grønn + Blå',
    },
    {
      id: 'cos',
      title: 'cos(v)',
      num: 'Hosliggende',
      numCls: 'text-orange-700',
      den: 'Hypotenus',
      denCls: 'text-blue-700',
      whenText: 'Oransje + Blå',
    },
    {
      id: 'tan',
      title: 'tan(v)',
      num: 'Motstående',
      numCls: 'text-emerald-700',
      den: 'Hosliggende',
      denCls: 'text-orange-700',
      whenText: 'Grønn + Oransje',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
      {/* Left: Selector & Inputs (5 cols) */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            1. Velg TO ting du kjenner
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Kryss av de to opplysningene som står i oppgaven og skriv inn tallene.
          </p>
          <button
            type="button"
            onClick={() => setSelected(['opp', 'hyp'])}
            className={`mt-3 w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-left flex flex-wrap items-center justify-between gap-1.5 ${
              target === 'angle'
                ? 'bg-purple-50 border-purple-300 text-purple-900'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <span>Skal du finne en ukjent vinkel? (Invers trigonometri)</span>
            <span className="font-mono font-bold text-purple-700">sin⁻¹ / cos⁻¹ / tan⁻¹</span>
          </button>
        </div>

        <div className="space-y-3">
          {ITEMS.map((item) => {
            const isChecked = selected.includes(item.key);
            return (
              <div
                key={item.key}
                className={`border rounded-lg p-3.5 transition-all ${
                  isChecked
                    ? `${item.borderActive} ${item.bgActive}`
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleKnown(item.key)}
                    aria-pressed={isChecked}
                    className="flex items-center gap-3 text-left cursor-pointer flex-1 min-h-[44px] py-1"
                  >
                    <span
                      className={`w-6 h-6 rounded flex items-center justify-center border transition-colors shrink-0 ${
                        isChecked
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                    <span className={`font-semibold text-base ${item.colorClass}`}>
                      {item.label}
                    </span>
                  </button>

                  {isChecked && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label={`Verdi for ${item.label}`}
                        value={values[item.key]}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            [item.key]: e.target.value,
                          }))
                        }
                        placeholder={item.placeholder}
                        className="w-24 min-h-[44px] px-2.5 py-1.5 text-base text-right font-mono font-semibold text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
                      />
                      {item.unit && (
                        <span className="text-sm font-semibold text-slate-600 w-3">
                          {item.unit}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Target selector if angle + 1 side */}
        {hasTwo && possibleTargets.length > 1 && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-900 mb-2">
              2. Hva vil du regne ut?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {possibleTargets.map((t) => {
                const active = target === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPreferredTarget(t)}
                    className={`min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-semibold border transition-all cursor-pointer whitespace-normal leading-tight ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Finn {getLabel(t)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mini live triangle preview + direct link to simulator */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <p className="text-xs font-semibold text-slate-500">
            Slik ser oppgaven ut på trekanten
          </p>
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
            {renderMiniTriangle()}
          </div>
          {onOpenSimulator && (
            <button
              type="button"
              onClick={() =>
                onOpenSimulator(
                  solution ? solution.triAngle : 35,
                  solution ? solution.triHyp : 50
                )
              }
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap"
            >
              <span>Test denne trekanten i simulatoren</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Highlighted Formula, Step-by-Step, Calculator Guide (7 cols) */}
      <div className="lg:col-span-7 space-y-4 sm:space-y-5">
        {/* 3 Formula Spotlight Row */}
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-lg font-bold text-slate-900">
              {target === 'angle'
                ? 'Invers trigonometri lyser opp (finn vinkel)'
                : 'Riktig formel lyser opp'}
            </h3>
            {target === 'angle' && (
              <span className="text-xs font-semibold text-purple-700">
                Ukjent = Vinkel v
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {formulaCards.map((fc) => {
              const isMatch = activeFormula === fc.id;
              const isInverse = target === 'angle';
              const displayTitle = isInverse ? `v = ${fc.id}⁻¹(...)` : fc.title;
              return (
                <div
                  key={fc.id}
                  className={`rounded-lg border p-3.5 text-center transition-all ${
                    isMatch
                      ? isInverse
                        ? 'border-purple-700 bg-purple-900 text-white shadow-sm'
                        : 'border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 text-slate-400 opacity-55'
                  }`}
                >
                  <div className="font-mono text-base font-bold mb-1.5">
                    {displayTitle}
                  </div>
                  <div className="inline-flex flex-col items-center font-mono text-xs leading-snug">
                    <span className={isMatch ? 'text-emerald-300 font-semibold' : fc.numCls}>
                      {fc.num}
                    </span>
                    <span className={`w-full h-px my-0.5 ${isMatch ? 'bg-slate-500' : 'bg-slate-300'}`} />
                    <span className={isMatch ? 'text-blue-300 font-semibold' : fc.denCls}>
                      {fc.den}
                    </span>
                  </div>
                  <div
                    className={`mt-2 pt-1.5 border-t text-[11px] font-semibold ${
                      isMatch
                        ? 'border-white/20 text-slate-200'
                        : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    Når: {fc.whenText}
                  </div>
                </div>
              );
            })}
          </div>

          {activeFormula && (
            <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
              <strong className="text-slate-900">Hvorfor velger vi denne akkurat nå?</strong>{' '}
              {target === 'angle' ? (
                <>
                  Du kjenner to sider ({formulaCards.find((f) => f.id === activeFormula)?.whenText}) og skal finne{' '}
                  <strong className="text-purple-700">vinkelen</strong> — da bruker du alltid invers (<span className="font-mono font-bold">{activeFormula}⁻¹</span>).
                </>
              ) : (
                <>
                  Oppgaven kobler sammen{' '}
                  <strong>{formulaCards.find((f) => f.id === activeFormula)?.whenText}</strong> og vinkelen — da er det alltid{' '}
                  <span className="font-mono font-bold text-slate-900">{activeFormula}(v)</span> som gjelder.
                </>
              )}
            </div>
          )}
        </div>

        {/* Step-by-step Solution */}
        {!hasTwo ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-base font-semibold text-slate-800">
              Velg én kjent verdi til på venstre side
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Du må alltid kjenne 2 ting i trekanten for å kunne regne ut resten.
            </p>
          </div>
        ) : solution?.error ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900">Sjekk tallene dine</p>
              <p className="text-sm text-amber-800 mt-0.5">{solution.error}</p>
            </div>
          </div>
        ) : solution ? (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">
                Slik snur du formelen steg-for-steg
              </h3>

              <div className="space-y-3">
                {/* Step 1 */}
                <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500">Start med formelen</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-sm sm:text-base font-bold text-slate-900">
                      <span>{solution.baseFormula.left} =</span>
                      <span className={getColorClass(solution.baseFormula.numKey)}>
                        {solution.baseFormula.numLabel}
                      </span>
                      <span>/</span>
                      <span className={getColorClass(solution.baseFormula.denKey)}>
                        {solution.baseFormula.denLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500">Sett inn tallene du kjenner</p>
                    <p className="mt-1 font-mono text-sm sm:text-base font-bold text-slate-900 tabular-nums break-words">
                      {solution.step2}
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500">{solution.step3Title}</p>
                    <p className="mt-1 font-mono text-sm sm:text-base font-bold text-slate-900 tabular-nums break-words">
                      {solution.step3Expr}
                    </p>
                  </div>
                </div>

                {/* Step 4 (Final Answer) */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-lg bg-slate-900 text-white">
                  <span className="text-sm font-semibold text-slate-300">Ferdig utregnet svar</span>
                  <span className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
                    {solution.step4}
                  </span>
                </div>
              </div>
            </div>

            {/* Calculator Button Guide */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6">
              <div className="flex items-center gap-2.5 mb-2">
                <Calculator className="w-5 h-5 text-slate-700" />
                <h3 className="text-lg font-bold text-slate-900">
                  Kalkulator-knapp-guide
                </h3>
              </div>
              <p className="text-sm text-slate-600 mb-4">{solution.calcTip}</p>

              <div className="flex flex-wrap items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg p-4">
                {solution.calcKeys.map((k, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center min-w-[40px] h-10 px-3 rounded-md font-mono text-sm font-bold border-b-2 shadow-xs tabular-nums ${
                        k.accent === 'shift'
                          ? 'bg-amber-400 text-slate-950 border-amber-600'
                          : k.accent === 'fn'
                          ? 'bg-slate-800 text-white border-slate-950'
                          : k.accent === 'eq'
                          ? 'bg-blue-600 text-white border-blue-800'
                          : 'bg-white text-slate-900 border-slate-300'
                      }`}
                    >
                      {k.label}
                    </span>
                    {idx < solution.calcKeys.length - 1 && (
                      <span className="text-slate-400 text-xs font-bold">→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
