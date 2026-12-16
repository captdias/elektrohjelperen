import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  degToRad,
  fmtDeg,
  fmtRatio,
  fmtSide,
  parseNumInput,
  radToDeg,
  ROLE_COLORS,
} from '../utils/math';

type Level = 'matte' | 'elektro';
type TopicFilter = 'all' | 'inverse';

interface Problem {
  id: number;
  level: Level;
  title: string;
  question: string;
  unit: string;
  decimals: 0 | 1 | 2;
  answer: number;
  // Triangle visualization props
  angleA: number;
  viewFrom: 'A' | 'B';
  hypLabel: string;
  oppLabel: string;
  adjLabel: string;
  angleLabel: string;
  unknownRole: 'hyp' | 'opp' | 'adj' | 'angle' | 'cosphi';
  // Hints & solution
  hint1Colors: string;
  hint2Formula: string;
  solutionSteps: string[];
  answerFormatted: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateMathProblem(id: number, filter: TopicFilter): Problem {
  const type = filter === 'inverse' ? pick([5, 6, 7]) : randInt(1, 7);
  const viewFrom: 'A' | 'B' = Math.random() < 0.5 ? 'A' : 'B';
  const v = pick([22, 25, 28, 30, 32, 35, 38, 40, 42, 45, 50, 55, 60, 65]);
  const angleA = viewFrom === 'A' ? v : 90 - v;
  const hyp = pick([10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100]);

  const opp = Math.round(hyp * Math.sin(degToRad(v)) * 10) / 10;
  const adj = Math.round(hyp * Math.cos(degToRad(v)) * 10) / 10;

  if (type === 1) {
    // Find Motstående using sin
    return {
      id,
      level: 'matte',
      title: 'Finn motstående katet',
      question: `I trekanten ser vi fra vinkel ${viewFrom} = ${v}°. Hypotenusen er ${hyp}. Hvor lang er den motstående kateten?`,
      unit: '',
      decimals: 1,
      answer: Math.round(hyp * Math.sin(degToRad(v)) * 10) / 10,
      angleA,
      viewFrom,
      hypLabel: `Hyp = ${hyp}`,
      oppLabel: 'Mot = ?',
      adjLabel: '',
      angleLabel: `${v}°`,
      unknownRole: 'opp',
      hint1Colors: `Du kjenner Blå (Hypotenus = ${hyp}) og vinkelen (${v}°). Du skal finne Grønn (Motstående katet — den som øyet ser rett på).`,
      hint2Formula: `Bruk sinus: sin(v) = Motstående / Hypotenus. Snu formelen til: Motstående = Hypotenus · sin(v).`,
      solutionSteps: [
        `sin(${v}°) = Motstående / ${hyp}`,
        `Motstående = ${hyp} · sin(${v}°)` ,
        `Motstående ≈ ${fmtSide(hyp * Math.sin(degToRad(v)))}`,
      ],
      answerFormatted: fmtSide(hyp * Math.sin(degToRad(v))),
    };
  }

  if (type === 2) {
    // Find Hosliggende using cos
    return {
      id,
      level: 'matte',
      title: 'Finn hosliggende katet',
      question: `Sett fra vinkel ${viewFrom} = ${v}° er Hypotenusen ${hyp}. Hvor lang er den hosliggende kateten?`,
      unit: '',
      decimals: 1,
      answer: Math.round(hyp * Math.cos(degToRad(v)) * 10) / 10,
      angleA,
      viewFrom,
      hypLabel: `Hyp = ${hyp}`,
      oppLabel: '',
      adjLabel: 'Hos = ?',
      angleLabel: `${v}°`,
      unknownRole: 'adj',
      hint1Colors: `Du kjenner Blå (Hypotenus = ${hyp}) og vinkelen (${v}°). Du skal finne Oransje (Hosliggende katet — den som ligger inntil vinkelen).`,
      hint2Formula: `Bruk cosinus: cos(v) = Hosliggende / Hypotenus. Snu formelen til: Hosliggende = Hypotenus · cos(v).`,
      solutionSteps: [
        `cos(${v}°) = Hosliggende / ${hyp}`,
        `Hosliggende = ${hyp} · cos(${v}°)` ,
        `Hosliggende ≈ ${fmtSide(hyp * Math.cos(degToRad(v)))}`,
      ],
      answerFormatted: fmtSide(hyp * Math.cos(degToRad(v))),
    };
  }

  if (type === 3) {
    // Find Motstående using tan
    const adjNice = pick([10, 12, 15, 20, 24, 30, 40]);
    const ans = Math.round(adjNice * Math.tan(degToRad(v)) * 10) / 10;
    return {
      id,
      level: 'matte',
      title: 'Bruk tangens til å finne katet',
      question: `Sett fra vinkel ${viewFrom} = ${v}° er hosliggende katet ${adjNice}. Hvor lang er motstående katet?`,
      unit: '',
      decimals: 1,
      answer: ans,
      angleA,
      viewFrom,
      hypLabel: '',
      oppLabel: 'Mot = ?',
      adjLabel: `Hos = ${adjNice}`,
      angleLabel: `${v}°`,
      unknownRole: 'opp',
      hint1Colors: `Hypotenusen (Blå) er ikke med her! Du kjenner Oransje (Hosliggende = ${adjNice}) og skal finne Grønn (Motstående).`,
      hint2Formula: `Når bare katetene er med, bruker du tangens: tan(v) = Motstående / Hosliggende → Motstående = Hosliggende · tan(v).`,
      solutionSteps: [
        `tan(${v}°) = Motstående / ${adjNice}`,
        `Motstående = ${adjNice} · tan(${v}°)` ,
        `Motstående ≈ ${fmtSide(ans)}`,
      ],
      answerFormatted: fmtSide(ans),
    };
  }

  if (type === 4) {
    // Find Hypotenus when Opp is known (division!)
    const oppNice = pick([12, 15, 18, 20, 25, 30]);
    const ans = Math.round((oppNice / Math.sin(degToRad(v))) * 10) / 10;
    return {
      id,
      level: 'matte',
      title: 'Finn hypotenusen',
      question: `Sett fra vinkel ${viewFrom} = ${v}° er motstående katet ${oppNice}. Hvor lang er hypotenusen?`,
      unit: '',
      decimals: 1,
      answer: ans,
      angleA,
      viewFrom,
      hypLabel: 'Hyp = ?',
      oppLabel: `Mot = ${oppNice}`,
      adjLabel: '',
      angleLabel: `${v}°`,
      unknownRole: 'hyp',
      hint1Colors: `Du kjenner Grønn (Motstående = ${oppNice}) og vinkelen (${v}°), og skal finne Blå (Hypotenus).`,
      hint2Formula: `Bruk sinus: sin(v) = Motstående / Hypotenus. Siden Hypotenus står nederst, deler du: Hypotenus = Motstående ÷ sin(v).`,
      solutionSteps: [
        `sin(${v}°) = ${oppNice} / Hypotenus`,
        `Hypotenus = ${oppNice} ÷ sin(${v}°)` ,
        `Hypotenus ≈ ${fmtSide(ans)}`,
      ],
      answerFormatted: fmtSide(ans),
    };
  }

  if (type === 5) {
    // Find Angle using sin^-1
    const ansAngle = Math.round(radToDeg(Math.asin(opp / hyp)));
    return {
      id,
      level: 'matte',
      title: 'Finn den ukjente vinkelen',
      question: `I trekanten er Hypotenusen ${hyp} og motstående katet (rett overfor vinkel ${viewFrom}) er ${fmtSide(
        opp
      )}. Hvor stor er vinkel ${viewFrom}? (Svar i hele grader)`,
      unit: '°',
      decimals: 0,
      answer: ansAngle,
      angleA: viewFrom === 'A' ? ansAngle : 90 - ansAngle,
      viewFrom,
      hypLabel: `Hyp = ${hyp}`,
      oppLabel: `Mot = ${fmtSide(opp)}`,
      adjLabel: '',
      angleLabel: '?°',
      unknownRole: 'angle',
      hint1Colors: `Du kjenner Grønn (Motstående = ${fmtSide(opp)}) og Blå (Hypotenus = ${hyp}), og skal finne vinkelen.`,
      hint2Formula: `Bruk omvendt sinus (SHIFT + SIN på kalkulatoren): v = sin⁻¹(Motstående ÷ Hypotenus).`,
      solutionSteps: [
        `sin(${viewFrom}) = ${fmtSide(opp)} / ${hyp}`,
        `${viewFrom} = sin⁻¹(${fmtSide(opp)} ÷ ${hyp})`,
        `${viewFrom} ≈ ${ansAngle}°`,
      ],
      answerFormatted: `${ansAngle}°`,
    };
  }

  if (type === 6) {
    // type 6: Find Angle using tan^-1
    const ansAngleTan = Math.round(radToDeg(Math.atan(opp / adj)));
    return {
      id,
      level: 'matte',
      title: 'Finn vinkelen med invers tangens (tan⁻¹)',
      question: `Sett fra vinkel ${viewFrom} er motstående katet ${fmtSide(
        opp
      )} og hosliggende katet ${fmtSide(adj)}. Hvor stor er vinkel ${viewFrom}? (Hele grader)`,
      unit: '°',
      decimals: 0,
      answer: ansAngleTan,
      angleA: viewFrom === 'A' ? ansAngleTan : 90 - ansAngleTan,
      viewFrom,
      hypLabel: '',
      oppLabel: `Mot = ${fmtSide(opp)}`,
      adjLabel: `Hos = ${fmtSide(adj)}`,
      angleLabel: '?°',
      unknownRole: 'angle',
      hint1Colors: `Du kjenner Grønn (Motstående = ${fmtSide(opp)}) og Oransje (Hosliggende = ${fmtSide(
        adj
      )}). Blå (Hypotenus) er ikke med.`,
      hint2Formula: `Bruk invers tangens (SHIFT + TAN): v = tan⁻¹(Motstående ÷ Hosliggende).`,
      solutionSteps: [
        `tan(${viewFrom}) = ${fmtSide(opp)} / ${fmtSide(adj)}`,
        `${viewFrom} = tan⁻¹(${fmtSide(opp)} ÷ ${fmtSide(adj)})`,
        `${viewFrom} ≈ ${ansAngleTan}°`,
      ],
      answerFormatted: `${ansAngleTan}°`,
    };
  }

  // type 7: Find Angle using cos^-1
  const ansAngleCos = Math.round(radToDeg(Math.acos(adj / hyp)));
  return {
    id,
    level: 'matte',
    title: 'Finn vinkelen med invers cosinus (cos⁻¹)',
    question: `I trekanten er Hypotenusen ${hyp} og hosliggende katet inntil vinkel ${viewFrom} er ${fmtSide(
      adj
    )}. Hvor stor er vinkel ${viewFrom}? (Svar i hele grader)`,
    unit: '°',
    decimals: 0,
    answer: ansAngleCos,
    angleA: viewFrom === 'A' ? ansAngleCos : 90 - ansAngleCos,
    viewFrom,
    hypLabel: `Hyp = ${hyp}`,
    oppLabel: '',
    adjLabel: `Hos = ${fmtSide(adj)}`,
    angleLabel: '?°',
    unknownRole: 'angle',
    hint1Colors: `Du kjenner Oransje (Hosliggende = ${fmtSide(adj)}) og Blå (Hypotenus = ${hyp}), og skal finne vinkelen.`,
    hint2Formula: `Bruk invers cosinus (SHIFT + COS på kalkulatoren): v = cos⁻¹(Hosliggende ÷ Hypotenus).`,
    solutionSteps: [
      `cos(${viewFrom}) = ${fmtSide(adj)} / ${hyp}`,
      `${viewFrom} = cos⁻¹(${fmtSide(adj)} ÷ ${hyp})`,
      `${viewFrom} ≈ ${ansAngleCos}°`,
    ],
    answerFormatted: `${ansAngleCos}°`,
  };
}

function generateElectroProblem(id: number, filter: TopicFilter): Problem {
  const type = filter === 'inverse' ? pick([4, 6, 7]) : randInt(1, 7);
  const phi = pick([20, 25, 30, 35, 37, 40, 45, 50, 53, 60]);
  const sVal = pick([1000, 1500, 2000, 2500, 3000, 4000, 5000]);
  const pVal = Math.round(sVal * Math.cos(degToRad(phi)) * 10) / 10;
  const qVal = Math.round(sVal * Math.sin(degToRad(phi)) * 10) / 10;

  if (type === 1) {
    return {
      id,
      level: 'elektro',
      title: 'Regn ut aktiv effekt (P)',
      question: `En trefasemotor har tilsynelatende effekt S = ${sVal} VA og fasevinkel φ = ${phi}°. Hvor stor er den aktive nytteeffekten P (i Watt)?`,
      unit: 'W',
      decimals: 1,
      answer: pVal,
      angleA: phi,
      viewFrom: 'A',
      hypLabel: `S = ${sVal} VA`,
      oppLabel: '',
      adjLabel: 'P = ? W',
      angleLabel: `φ = ${phi}°`,
      unknownRole: 'adj',
      hint1Colors: `Du kjenner Blå (S = ${sVal} VA) og fasevinkelen φ = ${phi}°. Du skal finne Oransje (P, som ligger inntil vinkelen).`,
      hint2Formula: `P er hosliggende katet! Bruk cosinus: cos(φ) = P / S → P = S · cos(φ).`,
      solutionSteps: [
        `cos(${phi}°) = P / ${sVal}`,
        `P = ${sVal} · cos(${phi}°)` ,
        `P ≈ ${fmtSide(pVal)} W`,
      ],
      answerFormatted: `${fmtSide(pVal)} W`,
    };
  }

  if (type === 2) {
    return {
      id,
      level: 'elektro',
      title: 'Regn ut reaktiv effekt (Q)',
      question: `En induktiv last har tilsynelatende effekt S = ${sVal} VA og fasevinkel φ = ${phi}°. Hvor stor er den reaktive blindeffekten Q (i VAr)?`,
      unit: 'VAr',
      decimals: 1,
      answer: qVal,
      angleA: phi,
      viewFrom: 'A',
      hypLabel: `S = ${sVal} VA`,
      oppLabel: 'Q = ? VAr',
      adjLabel: '',
      angleLabel: `φ = ${phi}°`,
      unknownRole: 'opp',
      hint1Colors: `Du kjenner Blå (S = ${sVal} VA) og fasevinkelen φ = ${phi}°. Du skal finne Grønn (Q, motstående katet rett overfor φ).`,
      hint2Formula: `Q er motstående katet! Bruk sinus: sin(φ) = Q / S → Q = S · sin(φ).`,
      solutionSteps: [
        `sin(${phi}°) = Q / ${sVal}`,
        `Q = ${sVal} · sin(${phi}°)` ,
        `Q ≈ ${fmtSide(qVal)} VAr`,
      ],
      answerFormatted: `${fmtSide(qVal)} VAr`,
    };
  }

  if (type === 3) {
    const pClean = Math.round(pVal);
    const cosPhi = Math.round((pClean / sVal) * 100) / 100;
    return {
      id,
      level: 'elektro',
      title: 'Finn effektfaktoren (cos φ)',
      question: `Du måler aktiv effekt P = ${pClean} W og tilsynelatende effekt S = ${sVal} VA på en motor. Hva er effektfaktoren cos φ? (Svar med 2 desimaler)`,
      unit: '',
      decimals: 2,
      answer: cosPhi,
      angleA: phi,
      viewFrom: 'A',
      hypLabel: `S = ${sVal} VA`,
      oppLabel: '',
      adjLabel: `P = ${pClean} W`,
      angleLabel: 'cos φ = ?',
      unknownRole: 'cosphi',
      hint1Colors: `Du kjenner Oransje (P = ${pClean} W) og Blå (S = ${sVal} VA).`,
      hint2Formula: `Effektfaktoren cos φ er bare forholdet mellom P og S: cos φ = P ÷ S.`,
      solutionSteps: [
        `cos φ = P / S`,
        `cos φ = ${pClean} / ${sVal}`,
        `cos φ ≈ ${fmtRatio(cosPhi)}`,
      ],
      answerFormatted: fmtRatio(cosPhi),
    };
  }

  if (type === 4) {
    const pClean = Math.round(pVal);
    const ansPhi = Math.round(radToDeg(Math.acos(pClean / sVal)));
    return {
      id,
      level: 'elektro',
      title: 'Finn fasevinkelen φ',
      question: `Et anlegg har aktiv effekt P = ${pClean} W og tilsynelatende effekt S = ${sVal} VA. Hvor stor er fasevinkelen φ? (Hele grader)`,
      unit: '°',
      decimals: 0,
      answer: ansPhi,
      angleA: ansPhi,
      viewFrom: 'A',
      hypLabel: `S = ${sVal} VA`,
      oppLabel: '',
      adjLabel: `P = ${pClean} W`,
      angleLabel: 'φ = ?°',
      unknownRole: 'angle',
      hint1Colors: `Du kjenner Oransje (P = ${pClean} W, hosliggende) og Blå (S = ${sVal} VA, hypotenus).`,
      hint2Formula: `Bruk omvendt cosinus (SHIFT + COS på kalkulatoren): φ = cos⁻¹(P ÷ S).`,
      solutionSteps: [
        `cos(φ) = ${pClean} / ${sVal}`,
        `φ = cos⁻¹(${pClean} ÷ ${sVal})`,
        `φ ≈ ${ansPhi}°`,
      ],
      answerFormatted: `${ansPhi}°`,
    };
  }

  if (type === 5) {
    const pClean = pick([1000, 1200, 1500, 2000, 2300, 3000]);
    const ansS = Math.round((pClean / Math.cos(degToRad(phi))) * 10) / 10;
    return {
      id,
      level: 'elektro',
      title: 'Finn tilsynelatende effekt (S)',
      question: `En viftemotor yter P = ${pClean} W aktiv effekt og har fasevinkel φ = ${phi}°. Hvor stor er den tilsynelatende effekten S (i VA) som sikringen må tåle?`,
      unit: 'VA',
      decimals: 1,
      answer: ansS,
      angleA: phi,
      viewFrom: 'A',
      hypLabel: 'S = ? VA',
      oppLabel: '',
      adjLabel: `P = ${pClean} W`,
      angleLabel: `φ = ${phi}°`,
      unknownRole: 'hyp',
      hint1Colors: `Du kjenner Oransje (P = ${pClean} W, hosliggende) og vinkelen φ = ${phi}°. Du skal finne Blå (S, hypotenus).`,
      hint2Formula: `cos(φ) = P / S. Siden S står nederst i brøken, deler du: S = P ÷ cos(φ).`,
      solutionSteps: [
        `cos(${phi}°) = ${pClean} / S`,
        `S = ${pClean} ÷ cos(${phi}°)` ,
        `S ≈ ${fmtSide(ansS)} VA`,
      ],
      answerFormatted: `${fmtSide(ansS)} VA`,
    };
  }

  if (type === 6) {
    // type 6: Find phi from P and Q
    const pNice = pick([1000, 1500, 2000, 2500]);
    const qNice = pick([500, 800, 1000, 1200, 1500]);
    const ansPhiTan = Math.round(radToDeg(Math.atan(qNice / pNice)));
    return {
      id,
      level: 'elektro',
      title: 'Finn fasevinkel fra P og Q (invers tangens)',
      question: `En kurs leverer P = ${pNice} W aktiv effekt og Q = ${qNice} VAr reaktiv effekt. Hva blir fasevinkelen φ? (Hele grader)`,
      unit: '°',
      decimals: 0,
      answer: ansPhiTan,
      angleA: ansPhiTan,
      viewFrom: 'A',
      hypLabel: '',
      oppLabel: `Q = ${qNice} VAr`,
      adjLabel: `P = ${pNice} W`,
      angleLabel: 'φ = ?°',
      unknownRole: 'angle',
      hint1Colors: `Du kjenner Grønn (Q = ${qNice} VAr, motstående) og Oransje (P = ${pNice} W, hosliggende).`,
      hint2Formula: `Bruk invers tangens (SHIFT + TAN): φ = tan⁻¹(Q ÷ P).`,
      solutionSteps: [
        `tan(φ) = ${qNice} / ${pNice}`,
        `φ = tan⁻¹(${qNice} ÷ ${pNice})`,
        `φ ≈ ${ansPhiTan}°`,
      ],
      answerFormatted: `${ansPhiTan}°`,
    };
  }

  // type 7: Find phi from Q and S (sin^-1)
  const qClean = Math.round(qVal);
  const ansPhiSin = Math.round(radToDeg(Math.asin(qClean / sVal)));
  return {
    id,
    level: 'elektro',
    title: 'Finn fasevinkel fra Q og S (invers sinus)',
    question: `En spolebelastning har reaktiv effekt Q = ${qClean} VAr og tilsynelatende effekt S = ${sVal} VA. Hvor stor er fasevinkelen φ? (Hele grader)`,
    unit: '°',
    decimals: 0,
    answer: ansPhiSin,
    angleA: ansPhiSin,
    viewFrom: 'A',
    hypLabel: `S = ${sVal} VA`,
    oppLabel: `Q = ${qClean} VAr`,
    adjLabel: '',
    angleLabel: 'φ = ?°',
    unknownRole: 'angle',
    hint1Colors: `Du kjenner Grønn (Q = ${qClean} VAr, motstående) og Blå (S = ${sVal} VA, hypotenus).`,
    hint2Formula: `Bruk invers sinus (SHIFT + SIN på kalkulatoren): φ = sin⁻¹(Q ÷ S).`,
    solutionSteps: [
      `sin(φ) = ${qClean} / ${sVal}`,
      `φ = sin⁻¹(${qClean} ÷ ${sVal})`,
      `φ ≈ ${ansPhiSin}°`,
    ],
    answerFormatted: `${ansPhiSin}°`,
  };
}

function createProblem(level: Level, filter: TopicFilter, id: number): Problem {
  return level === 'matte'
    ? generateMathProblem(id, filter)
    : generateElectroProblem(id, filter);
}

interface Tab4PracticeProps {
  onOpenSimulator?: (tab: 'triangle' | 'electro', angle: number) => void;
}

export default function Tab4Practice({ onOpenSimulator }: Tab4PracticeProps) {
  const [level, setLevel] = useState<Level>('matte');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');
  const [problem, setProblem] = useState<Problem>(() => generateMathProblem(1, 'all'));
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [userInput, setUserInput] = useState<string>('');
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [solvedCount, setSolvedCount] = useState<number>(0);

  const loadNewProblem = (nextLevel: Level = level, nextFilter: TopicFilter = topicFilter) => {
    setLevel(nextLevel);
    setTopicFilter(nextFilter);
    setProblem((prev) => createProblem(nextLevel, nextFilter, prev.id + 1));
    setHintStep(0);
    setShowSolution(false);
    setUserInput('');
    setCheckState('idle');
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseNumInput(userInput);
    if (isNaN(num)) return;

    const tolerance =
      problem.decimals === 0 ? 1 : problem.decimals === 2 ? 0.025 : 0.35;

    if (Math.abs(num - problem.answer) <= tolerance) {
      if (checkState !== 'correct') {
        setSolvedCount((c) => c + 1);
      }
      setCheckState('correct');
    } else {
      setCheckState('wrong');
    }
  };

  // Render problem triangle SVG
  const renderProblemTriangle = () => {
    const ang = Math.min(72, Math.max(18, problem.angleA));
    const hypPx = 220;
    const w = hypPx * Math.cos(degToRad(ang));
    const h = hypPx * Math.sin(degToRad(ang));

    const cx = 210;
    const cy = 170;
    const C = { x: cx + w / 2, y: cy + h / 2 };
    const A = { x: cx - w / 2, y: cy + h / 2 };
    const B = { x: cx + w / 2, y: cy - h / 2 };

    const bcIsOpp = problem.viewFrom === 'A';
    const bcColor = bcIsOpp ? ROLE_COLORS.opp.hex : ROLE_COLORS.adj.hex;
    const acColor = bcIsOpp ? ROLE_COLORS.adj.hex : ROLE_COLORS.opp.hex;

    const bcText = bcIsOpp ? problem.oppLabel : problem.adjLabel;
    const acText = bcIsOpp ? problem.adjLabel : problem.oppLabel;

    const arcR = 32;
    const activeCorner = problem.viewFrom === 'A' ? A : B;
    const eyePos =
      problem.viewFrom === 'A'
        ? { x: A.x - 22, y: A.y - 14 }
        : { x: B.x - 16, y: B.y - 22 };

    return (
      <svg viewBox="0 0 460 310" className="w-full h-auto select-none">
        <defs>
          <pattern id="practice-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="460" height="310" fill="url(#practice-grid)" />

        <polygon
          points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`}
          fill="#ffffff"
          fillOpacity="0.88"
        />

        {/* Right angle */}
        <path
          d={`M ${C.x - 14} ${C.y} L ${C.x - 14} ${C.y - 14} L ${C.x} ${C.y - 14}`}
          fill="none"
          stroke="#64748b"
          strokeWidth="1.8"
        />

        {/* Active angle arc */}
        {problem.viewFrom === 'A' ? (
          <path
            d={`M ${A.x} ${A.y} L ${A.x + arcR} ${A.y} A ${arcR} ${arcR} 0 0 0 ${
              A.x + arcR * Math.cos(degToRad(ang))
            } ${A.y - arcR * Math.sin(degToRad(ang))} Z`}
            fill={ROLE_COLORS.angle.hex}
            fillOpacity="0.22"
            stroke={ROLE_COLORS.angle.hex}
            strokeWidth="2.5"
          />
        ) : (
          <path
            d={`M ${B.x} ${B.y} L ${B.x} ${B.y + arcR} A ${arcR} ${arcR} 0 0 1 ${
              B.x - arcR * Math.cos(degToRad(ang))
            } ${B.y + arcR * Math.sin(degToRad(ang))} Z`}
            fill={ROLE_COLORS.angle.hex}
            fillOpacity="0.22"
            stroke={ROLE_COLORS.angle.hex}
            strokeWidth="2.5"
          />
        )}

        {/* Hint 1 sightline highlight */}
        {hintStep >= 1 && (
          <line
            x1={activeCorner.x}
            y1={activeCorner.y}
            x2={bcIsOpp ? B.x : (A.x + C.x) / 2}
            y2={bcIsOpp ? (B.y + C.y) / 2 : C.y}
            stroke={ROLE_COLORS.opp.hex}
            strokeWidth="2"
            strokeDasharray="6 5"
          />
        )}

        {/* Sides */}
        <line x1={B.x} y1={B.y} x2={C.x} y2={C.y} stroke={bcColor} strokeWidth="5" strokeLinecap="round" />
        <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke={acColor} strokeWidth="5" strokeLinecap="round" />
        <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={ROLE_COLORS.hyp.hex} strokeWidth="5" strokeLinecap="round" />

        {/* Eye indicator */}
        <g transform={`translate(${eyePos.x}, ${eyePos.y})`}>
          <circle cx="0" cy="0" r="14" fill={ROLE_COLORS.angle.hex} stroke="#ffffff" strokeWidth="2.5" />
          <g transform="translate(-8, -8)">
            <Eye width={16} height={16} color="#ffffff" strokeWidth={2.2} />
          </g>
        </g>

        {/* Angle text */}
        <text
          x={problem.viewFrom === 'A' ? A.x - 14 : B.x + 18}
          y={problem.viewFrom === 'A' ? A.y + 24 : B.y - 10}
          textAnchor="middle"
          fill={ROLE_COLORS.angle.hex}
          className="text-xs font-mono font-bold"
        >
          {problem.level === 'matte' ? `${problem.viewFrom}: ${problem.angleLabel}` : problem.angleLabel}
        </text>

        {/* Hyp label */}
        {problem.hypLabel && (
          <g transform={`translate(${(A.x + B.x) / 2 - 14}, ${(A.y + B.y) / 2 - 14})`}>
            <rect x="-54" y="-14" width="108" height="24" rx="5" fill="#eff6ff" stroke="#bfdbfe" />
            <text x="0" y="2" textAnchor="middle" fill="#1d4ed8" className="text-xs font-mono font-bold">
              {problem.hypLabel}
            </text>
          </g>
        )}

        {/* BC label */}
        {bcText && (
          <g transform={`translate(${B.x + 12}, ${(B.y + C.y) / 2})`}>
            <rect
              x="0"
              y="-13"
              width="102"
              height="26"
              rx="5"
              fill={bcIsOpp ? '#ecfdf5' : '#fff7ed'}
              stroke={bcIsOpp ? '#a7f3d0' : '#fed7aa'}
            />
            <text
              x="51"
              y="4"
              textAnchor="middle"
              fill={bcIsOpp ? '#047857' : '#c2410c'}
              className="text-xs font-mono font-bold"
            >
              {bcText}
            </text>
          </g>
        )}

        {/* AC label */}
        {acText && (
          <g transform={`translate(${(A.x + C.x) / 2}, ${C.y + 14})`}>
            <rect
              x="-54"
              y="0"
              width="108"
              height="26"
              rx="5"
              fill={bcIsOpp ? '#fff7ed' : '#ecfdf5'}
              stroke={bcIsOpp ? '#fed7aa' : '#a7f3d0'}
            />
            <text
              x="0"
              y="17"
              textAnchor="middle"
              fill={bcIsOpp ? '#c2410c' : '#047857'}
              className="text-xs font-mono font-bold"
            >
              {acText}
            </text>
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Level Selector + New Task */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="text-sm font-semibold text-slate-700 w-full sm:w-auto">Velg nivå:</span>
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => loadNewProblem('matte', topicFilter)}
              className={`min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-md text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                level === 'matte'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Matematikk
            </button>
            <button
              type="button"
              onClick={() => loadNewProblem('elektro', topicFilter)}
              className={`min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-md text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                level === 'elektro'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Elektro
            </button>
          </div>

          <div className="inline-flex flex-wrap items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => loadNewProblem(level, 'all')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                topicFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Alle oppgaver
            </button>
            <button
              type="button"
              onClick={() => loadNewProblem(level, 'inverse')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                topicFilter === 'inverse'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kun invers (finn vinkel)
            </button>
          </div>

          {solvedCount > 0 && (
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              Løst riktig i dag: <strong className="text-emerald-700">{solvedCount}</strong>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => loadNewProblem(level, topicFilter)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Ny oppgave</span>
        </button>
      </div>

      {/* Main Problem Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Question + Answer Input + Hints (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {level === 'matte' ? 'Grunnleggende trigonometri' : 'VG1 / VG2 Elektro'}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">{problem.title}</h2>
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed mt-2">
              {problem.question}
            </p>
          </div>

          {/* Answer form */}
          <form onSubmit={handleCheck} className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label htmlFor="answer-input" className="text-sm font-semibold text-slate-700">
                Ditt svar:
              </label>
              <input
                id="answer-input"
                type="text"
                inputMode="decimal"
                value={userInput}
                onChange={(e) => {
                  setUserInput(e.target.value);
                  if (checkState !== 'idle') setCheckState('idle');
                }}
                placeholder={problem.decimals === 2 ? 'f.eks. 0,71' : problem.decimals === 0 ? 'f.eks. 35' : 'f.eks. 28,7'}
                className="w-32 sm:w-36 min-h-[44px] px-3 py-2 font-mono text-base font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 tabular-nums"
              />
              {problem.unit && (
                <span className="font-mono text-sm font-bold text-slate-600">{problem.unit}</span>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Sjekk svar
            </button>
          </form>

          {/* Check Feedback */}
          {checkState === 'correct' && (
            <div className="flex items-center gap-3 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <div className="text-sm font-semibold">
                Helt riktig! Godt jobbet. Trykk «Ny oppgave» for å øve videre.
              </div>
            </div>
          )}

          {checkState === 'wrong' && (
            <div className="flex items-center gap-3 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-900">
              <XCircle className="w-5 h-5 text-red-700 shrink-0" />
              <div className="text-sm">
                Ikke helt riktig enda. Prøv et hint under for å se hvilke sider og formel som gjelder!
              </div>
            </div>
          )}

          {/* Stepwise Hint Buttons */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setHintStep((s) => (s < 1 ? 1 : s))}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-none ${
                hintStep >= 1
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Hint 1: Farger og sider</span>
            </button>

            <button
              type="button"
              onClick={() => setHintStep(2)}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-none ${
                hintStep >= 2
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Hint 2: Hvilken formel?</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSolution((v) => !v)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-none"
            >
              <span>{showSolution ? 'Skjul fasit' : 'Vis fasit'}</span>
            </button>
          </div>

          {/* Progressive Hint Boxes */}
          {hintStep >= 1 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-800">
              <p className="font-bold text-amber-900 mb-1">Hint 1 — Hvilke farger og sider?</p>
              <p>{problem.hint1Colors}</p>
            </div>
          )}

          {hintStep >= 2 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-800">
              <p className="font-bold text-amber-900 mb-1">Hint 2 — Riktig formel</p>
              <p>{problem.hint2Formula}</p>
            </div>
          )}

          {/* Full Solution */}
          {showSolution && (
            <div className="rounded-lg border border-slate-900 bg-slate-900 text-white p-4 space-y-2">
              <p className="text-xs font-semibold text-slate-400">Fasit og utregning</p>
              <div className="space-y-1 font-mono text-sm tabular-nums">
                {problem.solutionSteps.map((line, i) => (
                  <p key={i} className={i === problem.solutionSteps.length - 1 ? 'text-emerald-300 font-bold text-base pt-1' : 'text-slate-200'}>
                    {line}
                  </p>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-700 flex items-center justify-between">
                <span className="text-sm text-slate-300">Endelig svar:</span>
                <span className="font-mono text-lg font-bold text-white tabular-nums">
                  {problem.answerFormatted}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Problem Triangle Illustration (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Tegning av oppgaven
          </h3>
          <p className="text-xs text-slate-500 mb-3">
            Bruk fargene til å finne riktig formel.
          </p>
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg overflow-hidden">
            {renderProblemTriangle()}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-center font-semibold">
            <div className="py-1.5 px-1.5 sm:px-2 rounded bg-blue-50 text-blue-700 border border-blue-200">
              {level === 'matte' ? 'Blå: Hypotenus' : 'Blå: S (VA)'}
            </div>
            <div className="py-1.5 px-1.5 sm:px-2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              {level === 'matte' ? 'Grønn: Motstående' : 'Grønn: Q (VAr)'}
            </div>
            <div className="py-1.5 px-1.5 sm:px-2 rounded bg-orange-50 text-orange-700 border border-orange-200">
              {level === 'matte' ? 'Oransje: Hosliggende' : 'Oransje: P (W)'}
            </div>
          </div>

          {/* Quick 'Når bruker du hva?' checklist */}
          <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 space-y-1">
            <p className="font-bold text-slate-900">Når bruker du hva?</p>
            <p>
              • <span className="font-semibold text-emerald-700">Grønn</span> +{' '}
              <span className="font-semibold text-blue-700">Blå</span> →{' '}
              <span className="font-mono font-bold">sin</span>
            </p>
            <p>
              • <span className="font-semibold text-orange-700">Oransje</span> +{' '}
              <span className="font-semibold text-blue-700">Blå</span> →{' '}
              <span className="font-mono font-bold">cos</span>
            </p>
            <p>
              • <span className="font-semibold text-emerald-700">Grønn</span> +{' '}
              <span className="font-semibold text-orange-700">Oransje</span> (Blå mangler) →{' '}
              <span className="font-mono font-bold">tan</span>
            </p>
            <p className="text-purple-800 font-semibold pt-0.5">
              • Leter du etter vinkel? Bruk invers (SHIFT + sin/cos/tan)!
            </p>
          </div>

          {onOpenSimulator && (
            <button
              type="button"
              onClick={() =>
                onOpenSimulator(
                  level === 'matte' ? 'triangle' : 'electro',
                  problem.angleA
                )
              }
              className="mt-3 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-center"
            >
              <span>
                {level === 'matte'
                  ? 'Utforsk denne trekanten i simulatoren'
                  : 'Test denne vinkelen i elektro-simulatoren'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
