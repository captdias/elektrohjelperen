export const ROLE_COLORS = {
  hyp: {
    hex: '#2563EB',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    solidBg: 'bg-blue-600',
    ring: 'ring-blue-500',
    label: 'Hypotenus',
    electroLabel: 'S (Tilsynelatende effekt)',
    unit: 'VA',
  },
  opp: {
    hex: '#059669',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    solidBg: 'bg-emerald-600',
    ring: 'ring-emerald-500',
    label: 'Motstående katet',
    electroLabel: 'Q (Reaktiv effekt)',
    unit: 'VAr',
  },
  adj: {
    hex: '#EA580C',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-700',
    solidBg: 'bg-orange-600',
    ring: 'ring-orange-500',
    label: 'Hosliggende katet',
    electroLabel: 'P (Aktiv effekt)',
    unit: 'W',
  },
  angle: {
    hex: '#7E22CE',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-700',
    solidBg: 'bg-purple-700',
    ring: 'ring-purple-500',
    label: 'Vinkel v',
    electroLabel: 'Fasevinkel φ',
    unit: '°',
  },
} as const;

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Format angle as whole degrees (e.g. "37°") */
export function fmtDeg(deg: number): string {
  return `${Math.round(deg)}°`;
}

/** Format side length or power value with max 1 decimal using Norwegian comma */
export function fmtVal(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  if (Number.isInteger(rounded) || Math.abs(rounded - Math.round(rounded)) < 0.05) {
    return `${Math.round(rounded)}`;
  }
  return rounded.toFixed(1).replace('.', ',');
}

/** Format side length always up to 1 decimal, dropping .0 cleanly */
export function fmtSide(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  if (rounded % 1 === 0) {
    return `${rounded.toFixed(0)}`;
  }
  return rounded.toFixed(1).replace('.', ',');
}

/** Format cos phi or trig ratio with exactly 2 decimals using Norwegian comma */
export function fmtRatio(val: number): string {
  return val.toFixed(2).replace('.', ',');
}

/** Parse Norwegian or international numeric input string */
export function parseNumInput(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) return NaN;
  return Number(normalized);
}
