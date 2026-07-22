import type { Itinerary, SearchParams, SortMode } from '../lib/types';
import { ItineraryCard } from './ItineraryCard';
import { getAirport } from '../data/airports';

interface ResultsListProps {
  results: Itinerary[];
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  searchParams: SearchParams;
}

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'chance', label: 'Best chance' },
  { value: 'seats', label: 'Most open seats' },
  { value: 'duration', label: 'Shortest trip' },
  { value: 'departure', label: 'Earliest departure' },
];

export function ResultsList({ results, sortMode, onSortChange, searchParams }: ResultsListProps) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-slate-600">
          {results.length} {results.length === 1 ? 'option' : 'options'} from{' '}
          {getAirport(searchParams.origin).city} to {getAirport(searchParams.destination).city}
        </h2>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Sort by
          <select
            value={sortMode}
            onChange={(e) => onSortChange(e.target.value as SortMode)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b2545]/20"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          <p className="font-medium text-slate-700">No itineraries found.</p>
          <p className="mt-2 text-sm">Try allowing more layovers, or double-check the route is served on this date.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((itinerary) => (
            <ItineraryCard key={itinerary.id} itinerary={itinerary} />
          ))}
        </div>
      )}
    </div>
  );
}
