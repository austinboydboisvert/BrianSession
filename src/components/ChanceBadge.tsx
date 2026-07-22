import type { ChanceResult } from '../lib/types';

const STYLES: Record<ChanceResult['label'], string> = {
  'Very Likely': 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Likely: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Unlikely: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'Very Unlikely': 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export function ChanceBadge({ chance }: { chance: ChanceResult }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STYLES[chance.label]}`}
    >
      {chance.label}
      <span className="font-normal opacity-70">{chance.percent}%</span>
    </span>
  );
}
