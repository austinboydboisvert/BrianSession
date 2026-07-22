import { useMemo, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { SearchForm } from './components/SearchForm';
import { ResultsList } from './components/ResultsList';
import { FLIGHTS } from './data/mockData';
import { searchItineraries, sortItineraries } from './lib/routing';
import type { Itinerary, SearchParams, SortMode } from './lib/types';

export default function App() {
  const [lastSearch, setLastSearch] = useState<SearchParams | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('chance');

  const results = useMemo<Itinerary[]>(
    () => (lastSearch ? searchItineraries(lastSearch, FLIGHTS) : []),
    [lastSearch]
  );
  const sortedResults = useMemo(() => sortItineraries(results, sortMode), [results, sortMode]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <SearchForm onSearch={setLastSearch} />
        <div className="mt-8">
          {lastSearch ? (
            <ResultsList
              results={sortedResults}
              sortMode={sortMode}
              onSortChange={setSortMode}
              searchParams={lastSearch}
            />
          ) : (
            <IntroPanel />
          )}
        </div>
      </main>
    </div>
  );
}

function IntroPanel() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
      <p className="text-lg font-medium text-slate-700">Search a route to see your standby odds.</p>
      <p className="mt-2 text-sm">
        Jumpseat scans direct and connecting flights, ranks them by how likely you are to clear standby, and
        highlights your start and end airports on every itinerary.
      </p>
    </div>
  );
}
